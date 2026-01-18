-- =====================================================
-- TABELA DE NOTIFICACOES
-- =====================================================

-- Criar tabela de notificacoes se nao existir
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'task_assigned',
    'task_completed',
    'task_overdue',
    'proposal_sent',
    'proposal_accepted',
    'proposal_rejected',
    'contract_signed',
    'contract_expiring',
    'message_received',
    'company_created',
    'general'
  )),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indices para performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_organization_id ON notifications(organization_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;

-- Habilitar RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Politicas RLS
DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
CREATE POLICY "Users can view their own notifications"
  ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;
CREATE POLICY "Users can update their own notifications"
  ON notifications
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own notifications" ON notifications;
CREATE POLICY "Users can delete their own notifications"
  ON notifications
  FOR DELETE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Organization members can create notifications" ON notifications;
CREATE POLICY "Organization members can create notifications"
  ON notifications
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM organization_members
      WHERE organization_id = notifications.organization_id
      AND user_id = auth.uid()
      AND is_active = true
    )
  );

-- Habilitar Realtime para notificacoes
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- =====================================================
-- FUNCAO PARA LIMPAR NOTIFICACOES ANTIGAS
-- =====================================================

CREATE OR REPLACE FUNCTION cleanup_old_notifications()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM notifications
  WHERE created_at < NOW() - INTERVAL '30 days'
  AND is_read = true;
END;
$$;

-- =====================================================
-- TRIGGER PARA NOTIFICAR SOBRE TAREFAS ATRASADAS
-- =====================================================

CREATE OR REPLACE FUNCTION check_overdue_tasks()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  task_record RECORD;
BEGIN
  -- Buscar tarefas que venceram hoje e ainda nao foram notificadas
  FOR task_record IN
    SELECT t.id, t.title, t.assigned_to, t.organization_id
    FROM tasks t
    WHERE t.due_date::date = CURRENT_DATE
    AND t.status NOT IN ('done', 'cancelled')
    AND t.assigned_to IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM notifications n
      WHERE n.data->>'taskId' = t.id::text
      AND n.type = 'task_overdue'
      AND n.created_at::date = CURRENT_DATE
    )
  LOOP
    INSERT INTO notifications (
      organization_id,
      user_id,
      type,
      title,
      message,
      data
    ) VALUES (
      task_record.organization_id,
      task_record.assigned_to,
      'task_overdue',
      'Tarefa vencendo hoje',
      'A tarefa "' || task_record.title || '" vence hoje',
      jsonb_build_object('taskId', task_record.id)
    );
  END LOOP;
END;
$$;

-- =====================================================
-- TRIGGER PARA NOTIFICAR SOBRE CONTRATOS EXPIRANDO
-- =====================================================

CREATE OR REPLACE FUNCTION check_expiring_contracts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  contract_record RECORD;
  org_member RECORD;
BEGIN
  -- Buscar contratos que expiram em 30, 15, 7 ou 1 dia
  FOR contract_record IN
    SELECT c.id, c.title, c.organization_id, c.end_date,
           (c.end_date::date - CURRENT_DATE) as days_until_expiry
    FROM contracts c
    WHERE c.status = 'active'
    AND c.end_date IS NOT NULL
    AND (c.end_date::date - CURRENT_DATE) IN (30, 15, 7, 1)
    AND NOT EXISTS (
      SELECT 1 FROM notifications n
      WHERE n.data->>'contractId' = c.id::text
      AND n.type = 'contract_expiring'
      AND n.created_at::date = CURRENT_DATE
    )
  LOOP
    -- Notificar todos os membros ativos da organizacao
    FOR org_member IN
      SELECT user_id FROM organization_members
      WHERE organization_id = contract_record.organization_id
      AND is_active = true
    LOOP
      INSERT INTO notifications (
        organization_id,
        user_id,
        type,
        title,
        message,
        data
      ) VALUES (
        contract_record.organization_id,
        org_member.user_id,
        'contract_expiring',
        'Contrato expirando em ' || contract_record.days_until_expiry || ' dias',
        'O contrato "' || contract_record.title || '" expira em ' || contract_record.days_until_expiry || ' dias',
        jsonb_build_object(
          'contractId', contract_record.id,
          'daysUntilExpiry', contract_record.days_until_expiry
        )
      );
    END LOOP;
  END LOOP;
END;
$$;
