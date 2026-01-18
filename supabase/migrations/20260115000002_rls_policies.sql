-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Sistema Multi-tenant - AI FOCUS COMPANY CRM
-- =====================================================

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function para pegar o organization_id do usuário atual
CREATE OR REPLACE FUNCTION get_user_organization_id()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT organization_id
        FROM organization_members
        WHERE user_id = auth.uid()
        AND is_active = true
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function para verificar se usuário é membro da organização
CREATE OR REPLACE FUNCTION is_organization_member(org_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM organization_members
        WHERE organization_id = org_id
        AND user_id = auth.uid()
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function para verificar se usuário é admin ou owner
CREATE OR REPLACE FUNCTION is_organization_admin(org_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM organization_members
        WHERE organization_id = org_id
        AND user_id = auth.uid()
        AND role IN ('owner', 'admin')
        AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- HABILITAR RLS EM TODAS AS TABELAS
-- =====================================================

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE kanban_pipelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE kanban_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE kanban_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_charges ENABLE ROW LEVEL SECURITY;
ALTER TABLE fiscal_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLICIES - ORGANIZATIONS
-- =====================================================

CREATE POLICY "Users can view their organizations"
ON organizations FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM organization_members
        WHERE organization_members.organization_id = organizations.id
        AND organization_members.user_id = auth.uid()
        AND organization_members.is_active = true
    )
);

CREATE POLICY "Admins can update their organizations"
ON organizations FOR UPDATE
USING (is_organization_admin(id))
WITH CHECK (is_organization_admin(id));

CREATE POLICY "Anyone can create organizations"
ON organizations FOR INSERT
WITH CHECK (true);

-- =====================================================
-- POLICIES - ORGANIZATION MEMBERS
-- =====================================================

CREATE POLICY "Members can view their organization members"
ON organization_members FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Admins can manage members"
ON organization_members FOR ALL
USING (is_organization_admin(organization_id))
WITH CHECK (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - CRM COMPANIES
-- =====================================================

CREATE POLICY "Members can view companies in their org"
ON crm_companies FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create companies in their org"
ON crm_companies FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update companies in their org"
ON crm_companies FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete companies"
ON crm_companies FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - CRM CONTACTS
-- =====================================================

CREATE POLICY "Members can view contacts in their org"
ON crm_contacts FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create contacts in their org"
ON crm_contacts FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update contacts in their org"
ON crm_contacts FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete contacts"
ON crm_contacts FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - FINANCIAL CATEGORIES
-- =====================================================

CREATE POLICY "Members can view categories in their org"
ON financial_categories FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Admins can manage categories"
ON financial_categories FOR ALL
USING (is_organization_admin(organization_id))
WITH CHECK (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - FINANCIAL ACCOUNTS
-- =====================================================

CREATE POLICY "Members can view accounts in their org"
ON financial_accounts FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Admins can manage accounts"
ON financial_accounts FOR ALL
USING (is_organization_admin(organization_id))
WITH CHECK (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - FINANCIAL TRANSACTIONS
-- =====================================================

CREATE POLICY "Members can view transactions in their org"
ON financial_transactions FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create transactions in their org"
ON financial_transactions FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update transactions in their org"
ON financial_transactions FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete transactions"
ON financial_transactions FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - KANBAN PIPELINES
-- =====================================================

CREATE POLICY "Members can view pipelines in their org"
ON kanban_pipelines FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Admins can manage pipelines"
ON kanban_pipelines FOR ALL
USING (is_organization_admin(organization_id))
WITH CHECK (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - KANBAN COLUMNS
-- =====================================================

CREATE POLICY "Members can view columns"
ON kanban_columns FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM kanban_pipelines
        WHERE kanban_pipelines.id = kanban_columns.pipeline_id
        AND is_organization_member(kanban_pipelines.organization_id)
    )
);

CREATE POLICY "Admins can manage columns"
ON kanban_columns FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM kanban_pipelines
        WHERE kanban_pipelines.id = kanban_columns.pipeline_id
        AND is_organization_admin(kanban_pipelines.organization_id)
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM kanban_pipelines
        WHERE kanban_pipelines.id = kanban_columns.pipeline_id
        AND is_organization_admin(kanban_pipelines.organization_id)
    )
);

-- =====================================================
-- POLICIES - KANBAN CARDS
-- =====================================================

CREATE POLICY "Members can view cards in their org"
ON kanban_cards FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create cards in their org"
ON kanban_cards FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update cards in their org"
ON kanban_cards FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete cards"
ON kanban_cards FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - CHAT CONVERSATIONS
-- =====================================================

CREATE POLICY "Members can view conversations in their org"
ON chat_conversations FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create conversations in their org"
ON chat_conversations FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update conversations in their org"
ON chat_conversations FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete conversations"
ON chat_conversations FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - CHAT MESSAGES
-- =====================================================

CREATE POLICY "Members can view messages in their org"
ON chat_messages FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create messages in their org"
ON chat_messages FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update their messages"
ON chat_messages FOR UPDATE
USING (
    is_organization_member(organization_id) AND
    (sender_id = auth.uid() OR is_organization_admin(organization_id))
)
WITH CHECK (
    is_organization_member(organization_id) AND
    (sender_id = auth.uid() OR is_organization_admin(organization_id))
);

CREATE POLICY "Users can delete their messages"
ON chat_messages FOR DELETE
USING (
    is_organization_member(organization_id) AND
    (sender_id = auth.uid() OR is_organization_admin(organization_id))
);

-- =====================================================
-- POLICIES - TASKS
-- =====================================================

CREATE POLICY "Members can view tasks in their org"
ON tasks FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create tasks in their org"
ON tasks FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update tasks in their org"
ON tasks FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete tasks"
ON tasks FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - CALENDAR EVENTS
-- =====================================================

CREATE POLICY "Members can view events in their org"
ON calendar_events FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create events in their org"
ON calendar_events FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update events in their org"
ON calendar_events FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can delete their events"
ON calendar_events FOR DELETE
USING (
    is_organization_member(organization_id) AND
    (organizer_id = auth.uid() OR is_organization_admin(organization_id))
);

-- =====================================================
-- POLICIES - DOCUMENT TEMPLATES
-- =====================================================

CREATE POLICY "Members can view templates in their org"
ON document_templates FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Admins can manage templates"
ON document_templates FOR ALL
USING (is_organization_admin(organization_id))
WITH CHECK (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - PROPOSALS
-- =====================================================

CREATE POLICY "Members can view proposals in their org"
ON proposals FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create proposals in their org"
ON proposals FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update proposals in their org"
ON proposals FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete proposals"
ON proposals FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - CONTRACTS
-- =====================================================

CREATE POLICY "Members can view contracts in their org"
ON contracts FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create contracts in their org"
ON contracts FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update contracts in their org"
ON contracts FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete contracts"
ON contracts FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - BILLING CHARGES
-- =====================================================

CREATE POLICY "Members can view charges in their org"
ON billing_charges FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create charges in their org"
ON billing_charges FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update charges in their org"
ON billing_charges FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete charges"
ON billing_charges FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - FISCAL INVOICES
-- =====================================================

CREATE POLICY "Members can view invoices in their org"
ON fiscal_invoices FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create invoices in their org"
ON fiscal_invoices FOR INSERT
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Members can update invoices in their org"
ON fiscal_invoices FOR UPDATE
USING (is_organization_member(organization_id))
WITH CHECK (is_organization_member(organization_id));

CREATE POLICY "Admins can delete invoices"
ON fiscal_invoices FOR DELETE
USING (is_organization_admin(organization_id));

-- =====================================================
-- POLICIES - ACTIVITIES
-- =====================================================

CREATE POLICY "Members can view activities in their org"
ON activities FOR SELECT
USING (is_organization_member(organization_id));

CREATE POLICY "Members can create activities in their org"
ON activities FOR INSERT
WITH CHECK (is_organization_member(organization_id));

-- Activities são imutáveis (não podem ser atualizados ou deletados)

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- =====================================================
-- REALTIME SUBSCRIPTIONS
-- =====================================================

-- Habilitar realtime para tabelas de chat
ALTER PUBLICATION supabase_realtime ADD TABLE chat_conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE kanban_cards;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
