'use client';

import type {
  Company,
  CompanyInsert,
  CompanyUpdate,
  CompanyFilters,
  CompanyWithContacts,
} from 'src/types/crm';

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
// COMPANIES API SERVICE
// =====================================================

export const companiesApi = {
  // Listar todas as empresas
  async list(filters?: CompanyFilters): Promise<Company[]> {
    let query = supabase
      .from('crm_companies')
      .select('*')
      .order('created_at', { ascending: false });

    // Aplicar filtros
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.industry) {
      query = query.eq('industry', filters.industry);
    }

    if (filters?.owner_id) {
      query = query.eq('owner_id', filters.owner_id);
    }

    if (filters?.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,document.ilike.%${filters.search}%`
      );
    }

    if (filters?.tags && filters.tags.length > 0) {
      query = query.contains('tags', filters.tags);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Buscar empresa por ID
  async getById(id: string): Promise<Company | null> {
    const { data, error } = await supabase
      .from('crm_companies')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching company by ID:', error.message || error);
      throw new Error(error.message || 'Erro ao buscar empresa');
    }
    return data;
  },

  // Buscar empresa com contatos
  async getByIdWithContacts(id: string): Promise<CompanyWithContacts | null> {
    const { data, error } = await supabase
      .from('crm_companies')
      .select(
        `
        *,
        contacts:crm_contacts(*)
      `
      )
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching company with contacts:', error.message || error);
      throw new Error(error.message || 'Erro ao buscar empresa');
    }
    return data as any;
  },

  // Criar nova empresa
  async create(company: Omit<CompanyInsert, 'organization_id'>): Promise<Company> {
    const orgId = await getOrganizationId();

    const { data, error } = await supabase
      .from('crm_companies')
      .insert([{ ...company, organization_id: orgId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar empresa
  async update(id: string, updates: CompanyUpdate): Promise<Company> {
    const { data, error } = await supabase
      .from('crm_companies')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar empresa
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('crm_companies').delete().eq('id', id);

    if (error) throw error;
  },

  // Buscar estatísticas
  async getStats(): Promise<{
    total: number;
    leads: number;
    prospects: number;
    customers: number;
  }> {
    const { data: all } = await supabase
      .from('crm_companies')
      .select('status', { count: 'exact' });

    const stats = {
      total: all?.length || 0,
      leads: all?.filter((c) => c.status === 'lead').length || 0,
      prospects: all?.filter((c) => c.status === 'prospect').length || 0,
      customers: all?.filter((c) => c.status === 'customer').length || 0,
    };

    return stats;
  },

  // Converter lead para prospect
  async convertToProspect(id: string): Promise<Company> {
    return this.update(id, { status: 'prospect' });
  },

  // Converter prospect para customer
  async convertToCustomer(id: string): Promise<Company> {
    return this.update(id, { status: 'customer' });
  },

  // Adicionar tags
  async addTags(id: string, tags: string[]): Promise<Company> {
    const company = await this.getById(id);
    if (!company) throw new Error('Company not found');

    const existingTags = company.tags || [];
    const newTags = Array.from(new Set([...existingTags, ...tags]));

    return this.update(id, { tags: newTags });
  },

  // Remover tag
  async removeTag(id: string, tag: string): Promise<Company> {
    const company = await this.getById(id);
    if (!company) throw new Error('Company not found');

    const tags = (company.tags || []).filter((t) => t !== tag);

    return this.update(id, { tags });
  },
};
