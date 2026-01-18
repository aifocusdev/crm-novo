'use client';

import type {
  Contact,
  ContactInsert,
  ContactUpdate,
  ContactFilters,
  ContactWithCompany,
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
// CONTACTS API SERVICE
// =====================================================

export const contactsApi = {
  // Listar todos os contatos
  async list(filters?: ContactFilters): Promise<Contact[]> {
    let query = supabase
      .from('crm_contacts')
      .select('*')
      .order('created_at', { ascending: false });

    // Aplicar filtros
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.company_id) {
      query = query.eq('company_id', filters.company_id);
    }

    if (filters?.owner_id) {
      query = query.eq('owner_id', filters.owner_id);
    }

    if (filters?.is_decision_maker !== undefined) {
      query = query.eq('is_decision_maker', filters.is_decision_maker);
    }

    if (filters?.search) {
      query = query.or(
        `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,phone.ilike.%${filters.search}%`
      );
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Buscar contato por ID
  async getById(id: string): Promise<Contact | null> {
    const { data, error } = await supabase
      .from('crm_contacts')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching contact by ID:', error.message || error);
      throw new Error(error.message || 'Erro ao buscar contato');
    }
    return data;
  },

  // Buscar contato com empresa
  async getByIdWithCompany(id: string): Promise<ContactWithCompany | null> {
    const { data, error } = await supabase
      .from('crm_contacts')
      .select(
        `
        *,
        company:crm_companies(*)
      `
      )
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching contact with company:', error.message || error);
      throw new Error(error.message || 'Erro ao buscar contato');
    }
    return data as any;
  },

  // Buscar contatos por empresa
  async getByCompanyId(companyId: string): Promise<Contact[]> {
    const { data, error } = await supabase
      .from('crm_contacts')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Criar novo contato
  async create(contact: Omit<ContactInsert, 'organization_id'>): Promise<Contact> {
    const orgId = await getOrganizationId();

    const { data, error } = await supabase
      .from('crm_contacts')
      .insert([{ ...contact, organization_id: orgId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar contato
  async update(id: string, updates: ContactUpdate): Promise<Contact> {
    const { data, error } = await supabase
      .from('crm_contacts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar contato
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('crm_contacts').delete().eq('id', id);

    if (error) throw error;
  },

  // Buscar estatísticas
  async getStats(): Promise<{
    total: number;
    active: number;
    decisionMakers: number;
  }> {
    const { data: all } = await supabase.from('crm_contacts').select('status, is_decision_maker');

    const stats = {
      total: all?.length || 0,
      active: all?.filter((c) => c.status === 'active').length || 0,
      decisionMakers: all?.filter((c) => c.is_decision_maker).length || 0,
    };

    return stats;
  },

  // Adicionar tags
  async addTags(id: string, tags: string[]): Promise<Contact> {
    const contact = await this.getById(id);
    if (!contact) throw new Error('Contact not found');

    const existingTags = contact.tags || [];
    const newTags = Array.from(new Set([...existingTags, ...tags]));

    return this.update(id, { tags: newTags });
  },

  // Remover tag
  async removeTag(id: string, tag: string): Promise<Contact> {
    const contact = await this.getById(id);
    if (!contact) throw new Error('Contact not found');

    const tags = (contact.tags || []).filter((t) => t !== tag);

    return this.update(id, { tags });
  },

  // Marcar como tomador de decisão
  async setAsDecisionMaker(id: string, value: boolean): Promise<Contact> {
    return this.update(id, { is_decision_maker: value });
  },
};
