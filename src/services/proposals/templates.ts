'use client';

import type {
  ProposalTemplate,
  ProposalTemplateInsert,
  ProposalTemplateUpdate,
} from 'src/types/proposals';

import { supabase } from 'src/lib/supabase';

// =====================================================
// HELPERS
// =====================================================

async function getOrganizationId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Usuário não autenticado');
  }

  const { data: member } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single();

  if (member?.organization_id) {
    return member.organization_id;
  }

  throw new Error('Usuário sem organização');
}

// =====================================================
// PROPOSAL TEMPLATES SERVICE
// =====================================================

export const proposalTemplatesService = {
  // Listar templates
  async list(filters?: { category?: string; is_active?: boolean; search?: string }): Promise<ProposalTemplate[]> {
    try {
      const orgId = await getOrganizationId();

      let query = supabase
        .from('proposal_templates')
        .select('*')
        .eq('organization_id', orgId)
        .order('is_default', { ascending: false })
        .order('name', { ascending: true });

      if (filters?.category) {
        query = query.eq('category', filters.category);
      }

      if (filters?.is_active !== undefined) {
        query = query.eq('is_active', filters.is_active);
      }

      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) {
        // Tabela pode não existir ainda - retorna array vazio silenciosamente
        const tableNotExists =
          error.code === '42P01' ||
          error.message?.includes('does not exist') ||
          error.message?.includes('Could not find the table');

        if (tableNotExists) {
          console.warn('Tabela proposal_templates nao existe. Execute o SQL de criacao no Supabase.');
          return [];
        }
        console.error('Erro ao listar templates de proposta:', error.message || error);
        return [];
      }

      return (data as ProposalTemplate[]) || [];
    } catch (error: any) {
      // Erro silencioso se tabela não existe
      const tableNotExists =
        error?.message?.includes('does not exist') ||
        error?.message?.includes('Could not find the table');

      if (tableNotExists) {
        return [];
      }
      console.error('Erro ao listar templates de proposta:', error?.message || error);
      return [];
    }
  },

  // Buscar template por ID
  async getById(id: string): Promise<ProposalTemplate | null> {
    const { data, error } = await supabase
      .from('proposal_templates')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Erro ao buscar template de proposta:', error);
      return null;
    }

    return data as ProposalTemplate;
  },

  // Criar template
  async create(template: ProposalTemplateInsert): Promise<ProposalTemplate | null> {
    try {
      const orgId = await getOrganizationId();
      const { data: { user } } = await supabase.auth.getUser();

      // Se for marcado como default, remover default dos outros
      if (template.is_default) {
        await supabase
          .from('proposal_templates')
          .update({ is_default: false })
          .eq('organization_id', orgId);
      }

      const { data, error } = await supabase
        .from('proposal_templates')
        .insert({
          ...template,
          organization_id: orgId,
          created_by: user?.id,
          is_active: template.is_active ?? true,
          is_default: template.is_default ?? false,
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar template de proposta:', error);
        throw new Error(error.message);
      }

      return data as ProposalTemplate;
    } catch (error: any) {
      console.error('Erro ao criar template de proposta:', error);
      throw error;
    }
  },

  // Atualizar template
  async update(id: string, template: ProposalTemplateUpdate): Promise<ProposalTemplate | null> {
    try {
      // Se for marcado como default, remover default dos outros
      if (template.is_default) {
        const orgId = await getOrganizationId();
        await supabase
          .from('proposal_templates')
          .update({ is_default: false })
          .eq('organization_id', orgId);
      }

      const { data, error } = await supabase
        .from('proposal_templates')
        .update({
          ...template,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar template de proposta:', error);
        throw new Error(error.message);
      }

      return data as ProposalTemplate;
    } catch (error: any) {
      console.error('Erro ao atualizar template de proposta:', error);
      throw error;
    }
  },

  // Excluir template
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('proposal_templates')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir template de proposta:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Duplicar template
  async duplicate(id: string): Promise<ProposalTemplate | null> {
    const original = await this.getById(id);
    if (!original) {
      throw new Error('Template não encontrado');
    }

    return this.create({
      name: `${original.name} (Cópia)`,
      description: original.description,
      content: original.content,
      category: original.category,
      default_items: original.default_items,
      default_terms: original.default_terms,
      default_validity_days: original.default_validity_days,
      is_active: true,
      is_default: false,
    });
  },

  // Obter template padrão
  async getDefault(): Promise<ProposalTemplate | null> {
    try {
      const orgId = await getOrganizationId();

      const { data, error } = await supabase
        .from('proposal_templates')
        .select('*')
        .eq('organization_id', orgId)
        .eq('is_default', true)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('Erro ao buscar template padrão de proposta:', error);
        return null;
      }

      return data as ProposalTemplate;
    } catch (error) {
      console.error('Erro ao buscar template padrão de proposta:', error);
      return null;
    }
  },

  // Definir como padrão
  async setAsDefault(id: string): Promise<ProposalTemplate | null> {
    return this.update(id, { is_default: true });
  },

  // Toggle ativo/inativo
  async toggleActive(id: string): Promise<ProposalTemplate | null> {
    const template = await this.getById(id);
    if (!template) {
      throw new Error('Template não encontrado');
    }

    return this.update(id, { is_active: !template.is_active });
  },
};
