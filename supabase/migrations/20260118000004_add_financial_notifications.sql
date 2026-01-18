-- =====================================================
-- TRIGGERS DE NOTIFICACOES PARA FINANCAS E VENCIMENTOS
-- =====================================================

-- =====================================================
-- TRIGGER: Notificar quando transacao financeira vence
-- =====================================================
CREATE OR REPLACE FUNCTION notify_transaction_due()
RETURNS TRIGGER AS $$
BEGIN
    -- Verifica se a transacao tem vencimento nos proximos 3 dias e nao esta paga
    IF NEW.due_date IS NOT NULL
       AND NEW.status != 'paid'
       AND NEW.due_date <= CURRENT_DATE + INTERVAL '3 days'
       AND NEW.due_date >= CURRENT_DATE THEN

        -- Notifica o criador da transacao
        IF NEW.created_by IS NOT NULL THEN
            PERFORM create_notification(
                NEW.created_by,
                NEW.organization_id,
                CASE WHEN NEW.type = 'income' THEN 'general' ELSE 'general' END,
                CASE
                    WHEN NEW.due_date = CURRENT_DATE THEN 'Vencimento hoje!'
                    WHEN NEW.due_date = CURRENT_DATE + INTERVAL '1 day' THEN 'Vence amanha!'
                    ELSE format('Vence em %s dias', NEW.due_date - CURRENT_DATE)
                END,
                format('%s: %s - R$ %s',
                    CASE WHEN NEW.type = 'income' THEN 'Recebimento' ELSE 'Pagamento' END,
                    COALESCE(NEW.description, 'Transacao'),
                    NEW.amount::text
                ),
                jsonb_build_object('transaction_id', NEW.id, 'type', NEW.type, 'amount', NEW.amount)
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria trigger se a tabela financial_transactions existir
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'financial_transactions') THEN
        DROP TRIGGER IF EXISTS trigger_notify_transaction_due ON public.financial_transactions;
        CREATE TRIGGER trigger_notify_transaction_due
            AFTER INSERT OR UPDATE OF due_date, status ON public.financial_transactions
            FOR EACH ROW
            EXECUTE FUNCTION notify_transaction_due();
    END IF;
END $$;

-- =====================================================
-- TRIGGER: Notificar quando transacao e registrada
-- =====================================================
CREATE OR REPLACE FUNCTION notify_transaction_created()
RETURNS TRIGGER AS $$
BEGIN
    -- Notifica sobre nova receita ou despesa significativa (acima de R$ 1000)
    IF NEW.amount >= 1000 AND NEW.created_by IS NOT NULL THEN
        PERFORM create_notification(
            NEW.created_by,
            NEW.organization_id,
            'general',
            CASE WHEN NEW.type = 'income' THEN 'Nova receita registrada' ELSE 'Nova despesa registrada' END,
            format('%s de R$ %s foi registrada: %s',
                CASE WHEN NEW.type = 'income' THEN 'Receita' ELSE 'Despesa' END,
                NEW.amount::text,
                COALESCE(NEW.description, 'Sem descricao')
            ),
            jsonb_build_object('transaction_id', NEW.id, 'type', NEW.type, 'amount', NEW.amount)
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria trigger se a tabela financial_transactions existir
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'financial_transactions') THEN
        DROP TRIGGER IF EXISTS trigger_notify_transaction_created ON public.financial_transactions;
        CREATE TRIGGER trigger_notify_transaction_created
            AFTER INSERT ON public.financial_transactions
            FOR EACH ROW
            EXECUTE FUNCTION notify_transaction_created();
    END IF;
END $$;

-- =====================================================
-- TRIGGER: Notificar quando evento da agenda se aproxima
-- =====================================================
CREATE OR REPLACE FUNCTION notify_calendar_event_reminder()
RETURNS TRIGGER AS $$
BEGIN
    -- Notifica para eventos que comecam nas proximas 24 horas
    IF NEW.start_time IS NOT NULL
       AND NEW.start_time <= NOW() + INTERVAL '24 hours'
       AND NEW.start_time > NOW() THEN

        -- Notifica o criador do evento
        IF NEW.created_by IS NOT NULL THEN
            PERFORM create_notification(
                NEW.created_by,
                NEW.organization_id,
                'general',
                'Lembrete de evento',
                format('O evento "%s" comeca em breve', COALESCE(NEW.title, 'Evento')),
                jsonb_build_object('event_id', NEW.id, 'start_time', NEW.start_time)
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria trigger se a tabela calendar_events existir
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'calendar_events') THEN
        DROP TRIGGER IF EXISTS trigger_notify_calendar_reminder ON public.calendar_events;
        CREATE TRIGGER trigger_notify_calendar_reminder
            AFTER INSERT OR UPDATE OF start_time ON public.calendar_events
            FOR EACH ROW
            EXECUTE FUNCTION notify_calendar_event_reminder();
    END IF;
END $$;

-- =====================================================
-- TRIGGER: Notificar quando contrato expira em breve
-- =====================================================
CREATE OR REPLACE FUNCTION notify_contract_expiring()
RETURNS TRIGGER AS $$
DECLARE
    v_days_until INTEGER;
BEGIN
    -- Verifica se o contrato expira nos proximos 30 dias
    IF NEW.end_date IS NOT NULL
       AND NEW.status = 'active'
       AND NEW.end_date <= CURRENT_DATE + INTERVAL '30 days'
       AND NEW.end_date >= CURRENT_DATE THEN

        v_days_until := NEW.end_date - CURRENT_DATE;

        -- Notifica o criador do contrato
        IF NEW.created_by IS NOT NULL THEN
            PERFORM create_notification(
                NEW.created_by,
                NEW.organization_id,
                'contract_expiring',
                CASE
                    WHEN v_days_until <= 7 THEN 'Contrato expira em breve!'
                    ELSE 'Contrato proximo do vencimento'
                END,
                format('O contrato "%s" expira em %s dias', COALESCE(NEW.title, 'Contrato'), v_days_until),
                jsonb_build_object('contract_id', NEW.id, 'days_until_expiry', v_days_until, 'end_date', NEW.end_date)
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria trigger se a tabela contracts existir
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'contracts') THEN
        DROP TRIGGER IF EXISTS trigger_notify_contract_expiring ON public.contracts;
        CREATE TRIGGER trigger_notify_contract_expiring
            AFTER INSERT OR UPDATE OF end_date, status ON public.contracts
            FOR EACH ROW
            EXECUTE FUNCTION notify_contract_expiring();
    END IF;
END $$;

-- =====================================================
-- TRIGGER: Notificar quando tarefa esta atrasada
-- =====================================================
CREATE OR REPLACE FUNCTION notify_task_overdue()
RETURNS TRIGGER AS $$
BEGIN
    -- Verifica se a tarefa esta atrasada (due_date passou e nao esta completa)
    IF NEW.due_date IS NOT NULL
       AND NEW.status != 'done'
       AND NEW.due_date < CURRENT_DATE THEN

        -- Notifica o responsavel pela tarefa
        IF NEW.assigned_to IS NOT NULL THEN
            PERFORM create_notification(
                NEW.assigned_to,
                NEW.organization_id,
                'task_overdue',
                'Tarefa atrasada!',
                format('A tarefa "%s" esta atrasada desde %s',
                    COALESCE(NEW.title, 'Tarefa'),
                    to_char(NEW.due_date, 'DD/MM/YYYY')
                ),
                jsonb_build_object('task_id', NEW.id, 'due_date', NEW.due_date)
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria trigger se a tabela tasks existir
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tasks') THEN
        DROP TRIGGER IF EXISTS trigger_notify_task_overdue ON public.tasks;
        CREATE TRIGGER trigger_notify_task_overdue
            AFTER UPDATE OF due_date, status ON public.tasks
            FOR EACH ROW
            EXECUTE FUNCTION notify_task_overdue();
    END IF;
END $$;

-- =====================================================
-- TRIGGER: Notificar quando nova empresa e criada
-- =====================================================
CREATE OR REPLACE FUNCTION notify_company_created()
RETURNS TRIGGER AS $$
BEGIN
    -- Notifica o criador da empresa
    IF NEW.created_by IS NOT NULL THEN
        PERFORM create_notification(
            NEW.created_by,
            NEW.organization_id,
            'company_created',
            'Nova empresa cadastrada',
            format('A empresa "%s" foi cadastrada com sucesso', COALESCE(NEW.name, 'Empresa')),
            jsonb_build_object('company_id', NEW.id)
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cria trigger se a tabela companies existir
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'companies') THEN
        DROP TRIGGER IF EXISTS trigger_notify_company_created ON public.companies;
        CREATE TRIGGER trigger_notify_company_created
            AFTER INSERT ON public.companies
            FOR EACH ROW
            EXECUTE FUNCTION notify_company_created();
    END IF;
END $$;

-- =====================================================
-- FUNCAO: Verificar vencimentos diariamente (Job)
-- Esta funcao pode ser chamada por um cron job externo
-- =====================================================
CREATE OR REPLACE FUNCTION check_daily_notifications()
RETURNS void AS $$
DECLARE
    v_transaction RECORD;
    v_task RECORD;
    v_contract RECORD;
BEGIN
    -- Verificar transacoes vencendo hoje (se a tabela existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'financial_transactions') THEN
        FOR v_transaction IN
            SELECT * FROM public.financial_transactions
            WHERE due_date = CURRENT_DATE
            AND status != 'paid'
            AND created_by IS NOT NULL
        LOOP
            PERFORM create_notification(
                v_transaction.created_by,
                v_transaction.organization_id,
                'general',
                'Vencimento hoje!',
                format('%s vence hoje: R$ %s',
                    CASE WHEN v_transaction.type = 'income' THEN 'Recebimento' ELSE 'Pagamento' END,
                    v_transaction.amount::text
                ),
                jsonb_build_object('transaction_id', v_transaction.id, 'type', v_transaction.type)
            );
        END LOOP;
    END IF;

    -- Verificar tarefas vencendo hoje (se a tabela existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tasks') THEN
        FOR v_task IN
            SELECT * FROM public.tasks
            WHERE due_date = CURRENT_DATE
            AND status != 'done'
            AND assigned_to IS NOT NULL
        LOOP
            PERFORM create_notification(
                v_task.assigned_to,
                v_task.organization_id,
                'task_overdue',
                'Tarefa vence hoje!',
                format('A tarefa "%s" vence hoje', COALESCE(v_task.title, 'Tarefa')),
                jsonb_build_object('task_id', v_task.id)
            );
        END LOOP;
    END IF;

    -- Verificar contratos expirando em 7 dias (se a tabela existir)
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'contracts') THEN
        FOR v_contract IN
            SELECT * FROM public.contracts
            WHERE end_date = CURRENT_DATE + INTERVAL '7 days'
            AND status = 'active'
            AND created_by IS NOT NULL
        LOOP
            PERFORM create_notification(
                v_contract.created_by,
                v_contract.organization_id,
                'contract_expiring',
                'Contrato expira em 7 dias',
                format('O contrato "%s" expira em 7 dias', COALESCE(v_contract.title, 'Contrato')),
                jsonb_build_object('contract_id', v_contract.id, 'days_until_expiry', 7)
            );
        END LOOP;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================
GRANT EXECUTE ON FUNCTION check_daily_notifications() TO authenticated;
