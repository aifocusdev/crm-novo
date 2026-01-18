-- Criar tabela de templates de contratos
CREATE TABLE IF NOT EXISTS public.contract_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    content TEXT NOT NULL,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_contract_templates_organization ON public.contract_templates(organization_id);
CREATE INDEX IF NOT EXISTS idx_contract_templates_is_active ON public.contract_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_contract_templates_category ON public.contract_templates(category);

-- RLS
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;

-- Politica para gerenciar templates
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'contract_templates' AND policyname = 'Users can manage their organization templates'
    ) THEN
        CREATE POLICY "Users can manage their organization templates"
        ON public.contract_templates
        FOR ALL
        USING (
            organization_id IN (
                SELECT organization_id FROM public.organization_members
                WHERE user_id = auth.uid() AND is_active = true
            )
        );
    END IF;
END $$;
