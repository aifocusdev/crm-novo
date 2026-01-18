-- =====================================================
-- TRIGGERS DE NOTIFICAÇÕES AUTOMÁTICAS
-- =====================================================

-- Adicionar índices se não existirem
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_organization ON public.notifications(organization_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON public.notifications(type);

-- =====================================================
-- FUNÇÃO: Criar notificação
-- =====================================================
CREATE OR REPLACE FUNCTION create_notification(
    p_user_id UUID,
    p_organization_id UUID,
    p_type VARCHAR(50),
    p_title VARCHAR(255),
    p_message TEXT,
    p_data JSONB DEFAULT '{}'::jsonb
)
RETURNS UUID AS $$
DECLARE
    v_notification_id UUID;
BEGIN
    INSERT INTO public.notifications (user_id, organization_id, type, title, message, data)
    VALUES (p_user_id, p_organization_id, p_type, p_title, p_message, p_data)
    RETURNING id INTO v_notification_id;

    RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGER: Notificar quando tarefa é atribuída
-- =====================================================
CREATE OR REPLACE FUNCTION notify_task_assigned()
RETURNS TRIGGER AS $$
DECLARE
    v_assigner_name VARCHAR(255);
BEGIN
    -- Só notifica se assigned_to mudou e não é nulo
    IF NEW.assigned_to IS NOT NULL AND (OLD IS NULL OR OLD.assigned_to IS NULL OR OLD.assigned_to != NEW.assigned_to) THEN
        -- Buscar nome do atribuidor (usuário atual)
        SELECT COALESCE(display_name, email) INTO v_assigner_name
        FROM public.users
        WHERE id = auth.uid();

        PERFORM create_notification(
            NEW.assigned_to,
            NEW.organization_id,
            'task_assigned',
            'Nova tarefa atribuída',
            format('Você foi atribuído à tarefa: %s', NEW.title),
            jsonb_build_object('task_id', NEW.id, 'assigner', COALESCE(v_assigner_name, 'Sistema'))
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_notify_task_assigned ON public.tasks;
CREATE TRIGGER trigger_notify_task_assigned
    AFTER INSERT OR UPDATE OF assigned_to ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION notify_task_assigned();

-- =====================================================
-- TRIGGER: Notificar quando tarefa é completada
-- =====================================================
CREATE OR REPLACE FUNCTION notify_task_completed()
RETURNS TRIGGER AS $$
BEGIN
    -- Só notifica se status mudou para 'done'
    IF NEW.status = 'done' AND (OLD IS NULL OR OLD.status IS NULL OR OLD.status != 'done') THEN
        -- Notifica o criador da tarefa (se diferente de quem completou)
        IF NEW.created_by IS NOT NULL AND NEW.created_by != auth.uid() THEN
            PERFORM create_notification(
                NEW.created_by,
                NEW.organization_id,
                'task_completed',
                'Tarefa concluída',
                format('A tarefa "%s" foi concluída', NEW.title),
                jsonb_build_object('task_id', NEW.id)
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_notify_task_completed ON public.tasks;
CREATE TRIGGER trigger_notify_task_completed
    AFTER UPDATE OF status ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION notify_task_completed();

-- =====================================================
-- TRIGGER: Notificar quando proposta é aceita/rejeitada
-- =====================================================
CREATE OR REPLACE FUNCTION notify_proposal_status_change()
RETURNS TRIGGER AS $$
DECLARE
    v_company_name VARCHAR(255);
BEGIN
    -- Notifica quando status muda para accepted ou rejected
    IF NEW.status IN ('accepted', 'rejected') AND (OLD IS NULL OR OLD.status IS NULL OR OLD.status != NEW.status) THEN
        -- Buscar nome da empresa
        SELECT name INTO v_company_name
        FROM public.companies
        WHERE id = NEW.company_id;

        -- Notifica o criador da proposta
        IF NEW.created_by IS NOT NULL THEN
            IF NEW.status = 'accepted' THEN
                PERFORM create_notification(
                    NEW.created_by,
                    NEW.organization_id,
                    'proposal_accepted',
                    'Proposta aceita! 🎉',
                    format('A proposta "%s" foi aceita por %s', NEW.title, COALESCE(v_company_name, 'o cliente')),
                    jsonb_build_object('proposal_id', NEW.id, 'company_name', v_company_name)
                );
            ELSE
                PERFORM create_notification(
                    NEW.created_by,
                    NEW.organization_id,
                    'proposal_rejected',
                    'Proposta rejeitada',
                    format('A proposta "%s" foi rejeitada por %s', NEW.title, COALESCE(v_company_name, 'o cliente')),
                    jsonb_build_object('proposal_id', NEW.id, 'company_name', v_company_name)
                );
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_notify_proposal_status ON public.proposals;
CREATE TRIGGER trigger_notify_proposal_status
    AFTER UPDATE OF status ON public.proposals
    FOR EACH ROW
    EXECUTE FUNCTION notify_proposal_status_change();

-- =====================================================
-- TRIGGER: Notificar quando contrato é assinado
-- =====================================================
CREATE OR REPLACE FUNCTION notify_contract_signed()
RETURNS TRIGGER AS $$
DECLARE
    v_company_name VARCHAR(255);
BEGIN
    -- Notifica quando status muda para 'active' (assinado)
    IF NEW.status = 'active' AND (OLD IS NULL OR OLD.status IS NULL OR OLD.status != 'active') THEN
        -- Buscar nome da empresa
        SELECT name INTO v_company_name
        FROM public.companies
        WHERE id = NEW.company_id;

        -- Notifica o criador do contrato
        IF NEW.created_by IS NOT NULL THEN
            PERFORM create_notification(
                NEW.created_by,
                NEW.organization_id,
                'contract_signed',
                'Contrato assinado! 🎉',
                format('O contrato "%s" foi assinado por %s', NEW.title, COALESCE(v_company_name, 'o cliente')),
                jsonb_build_object('contract_id', NEW.id, 'company_name', v_company_name)
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_notify_contract_signed ON public.contracts;
CREATE TRIGGER trigger_notify_contract_signed
    AFTER UPDATE OF status ON public.contracts
    FOR EACH ROW
    EXECUTE FUNCTION notify_contract_signed();
