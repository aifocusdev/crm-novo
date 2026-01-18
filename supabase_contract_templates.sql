-- =====================================================
-- TABELA: contract_templates
-- Modelos de contratos com variáveis dinâmicas
-- =====================================================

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

-- Índices
CREATE INDEX IF NOT EXISTS idx_contract_templates_organization ON public.contract_templates(organization_id);
CREATE INDEX IF NOT EXISTS idx_contract_templates_category ON public.contract_templates(category);
CREATE INDEX IF NOT EXISTS idx_contract_templates_is_active ON public.contract_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_contract_templates_is_default ON public.contract_templates(is_default);

-- Comentários
COMMENT ON TABLE public.contract_templates IS 'Modelos de contratos com variáveis dinâmicas';
COMMENT ON COLUMN public.contract_templates.name IS 'Nome do modelo';
COMMENT ON COLUMN public.contract_templates.description IS 'Descrição do modelo';
COMMENT ON COLUMN public.contract_templates.content IS 'Conteúdo do modelo com variáveis {{variavel}}';
COMMENT ON COLUMN public.contract_templates.category IS 'Categoria do modelo (prestacao_servicos, locacao, venda, etc)';
COMMENT ON COLUMN public.contract_templates.is_active IS 'Se o modelo está ativo e disponível para uso';
COMMENT ON COLUMN public.contract_templates.is_default IS 'Se é o modelo padrão da organização';

-- RLS (Row Level Security)
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver templates da sua organização
CREATE POLICY "Users can view their organization templates"
ON public.contract_templates
FOR SELECT
USING (
    organization_id IN (
        SELECT organization_id FROM public.organization_members
        WHERE user_id = auth.uid() AND is_active = true
    )
);

-- Política: Usuários podem inserir templates na sua organização
CREATE POLICY "Users can insert templates in their organization"
ON public.contract_templates
FOR INSERT
WITH CHECK (
    organization_id IN (
        SELECT organization_id FROM public.organization_members
        WHERE user_id = auth.uid() AND is_active = true
    )
);

-- Política: Usuários podem atualizar templates da sua organização
CREATE POLICY "Users can update their organization templates"
ON public.contract_templates
FOR UPDATE
USING (
    organization_id IN (
        SELECT organization_id FROM public.organization_members
        WHERE user_id = auth.uid() AND is_active = true
    )
);

-- Política: Usuários podem deletar templates da sua organização
CREATE POLICY "Users can delete their organization templates"
ON public.contract_templates
FOR DELETE
USING (
    organization_id IN (
        SELECT organization_id FROM public.organization_members
        WHERE user_id = auth.uid() AND is_active = true
    )
);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_contract_templates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_contract_templates_updated_at ON public.contract_templates;
CREATE TRIGGER trigger_contract_templates_updated_at
    BEFORE UPDATE ON public.contract_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_contract_templates_updated_at();

-- =====================================================
-- TEMPLATE PADRÃO DE EXEMPLO
-- =====================================================

-- Inserir um template de exemplo (execute após ter uma organização)
-- INSERT INTO public.contract_templates (organization_id, name, description, category, content, is_active, is_default)
-- VALUES (
--     'SUA_ORGANIZATION_ID_AQUI',
--     'Contrato de Prestação de Serviços',
--     'Modelo padrão para prestação de serviços',
--     'prestacao_servicos',
--     'CONTRATO DE PRESTAÇÃO DE SERVIÇOS...',
--     true,
--     true
-- );
