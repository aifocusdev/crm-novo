'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// TYPES (Baseados na estrutura real do Supabase)
// =====================================================

export type ProposalStatus = 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected' | 'expired';

export interface ProposalItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Proposal {
  id: string;
  organization_id: string;
  proposal_number: string;
  title: string;
  company_id: string;
  contact_id?: string | null;
  template_id?: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  content?: string | null;
  items: ProposalItem[];
  terms?: string | null;
  issue_date: string;
  expiry_date?: string | null;
  accepted_date?: string | null;
  status: ProposalStatus;
  signature_url?: string | null;
  signed_at?: string | null;
  signed_by?: string | null;
  notes?: string | null;
  attachments?: any[] | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProposalWithRelations extends Proposal {
  company?: { id: string; name: string; logo_url?: string | null } | null;
  contact?: { id: string; first_name: string; last_name: string; email?: string | null } | null;
}

export interface ProposalInsert {
  title: string;
  company_id: string;
  contact_id?: string | null;
  items: ProposalItem[];
  subtotal: number;
  discount?: number;
  tax?: number;
  total: number;
  content?: string | null;
  terms?: string | null;
  issue_date?: string;
  expiry_date?: string | null;
  status?: ProposalStatus;
  notes?: string | null;
}

export interface ProposalUpdate {
  title?: string;
  company_id?: string;
  contact_id?: string | null;
  items?: ProposalItem[];
  subtotal?: number;
  discount?: number;
  tax?: number;
  total?: number;
  content?: string | null;
  terms?: string | null;
  expiry_date?: string | null;
  status?: ProposalStatus;
  accepted_date?: string | null;
  signed_at?: string | null;
  signed_by?: string | null;
  notes?: string | null;
}

export interface ProposalFilters {
  status?: ProposalStatus;
  company_id?: string;
  contact_id?: string;
  valid_after?: string;
  valid_before?: string;
  min_total?: number;
  max_total?: number;
  search?: string;
}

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

async function generateProposalNumber(orgId: string): Promise<string> {
  const year = new Date().getFullYear();
  const { count } = await supabase
    .from('proposals')
    .select('*', { count: 'exact', head: true })
    .eq('organization_id', orgId);

  const number = (count || 0) + 1;
  return `PP-${year}-${number.toString().padStart(4, '0')}`;
}

// =====================================================
// PROPOSALS SERVICE
// =====================================================

export const proposalsService = {
  // Listar propostas
  async list(filters?: ProposalFilters): Promise<ProposalWithRelations[]> {
    try {
      const orgId = await getOrganizationId();

      let query = supabase
        .from('proposals')
        .select(`
          *,
          company:crm_companies(id, name, logo_url),
          contact:crm_contacts(id, first_name, last_name, email)
        `)
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false });

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }

      if (filters?.company_id) {
        query = query.eq('company_id', filters.company_id);
      }

      if (filters?.contact_id) {
        query = query.eq('contact_id', filters.contact_id);
      }

      if (filters?.valid_after) {
        query = query.gte('expiry_date', filters.valid_after);
      }

      if (filters?.valid_before) {
        query = query.lte('expiry_date', filters.valid_before);
      }

      if (filters?.min_total) {
        query = query.gte('total', filters.min_total);
      }

      if (filters?.max_total) {
        query = query.lte('total', filters.max_total);
      }

      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,proposal_number.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao listar propostas:', error);
        return [];
      }

      return (data as ProposalWithRelations[]) || [];
    } catch (error) {
      console.error('Erro ao listar propostas:', error);
      return [];
    }
  },

  // Buscar proposta por ID
  async getById(id: string): Promise<ProposalWithRelations | null> {
    const { data, error } = await supabase
      .from('proposals')
      .select(`
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, email)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erro ao buscar proposta:', error);
      return null;
    }

    return data as ProposalWithRelations;
  },

  // Criar proposta
  async create(proposal: ProposalInsert): Promise<Proposal | null> {
    try {
      const orgId = await getOrganizationId();
      const { data: { user } } = await supabase.auth.getUser();
      const proposalNumber = await generateProposalNumber(orgId);

      const { data, error } = await supabase
        .from('proposals')
        .insert({
          ...proposal,
          organization_id: orgId,
          proposal_number: proposalNumber,
          status: proposal.status || 'draft',
          issue_date: proposal.issue_date || new Date().toISOString().split('T')[0],
          discount: proposal.discount || 0,
          tax: proposal.tax || 0,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar proposta:', error);
        throw new Error(error.message);
      }

      return data as Proposal;
    } catch (error: any) {
      console.error('Erro ao criar proposta:', error);
      throw error;
    }
  },

  // Atualizar proposta
  async update(id: string, proposal: ProposalUpdate): Promise<Proposal | null> {
    const { data, error } = await supabase
      .from('proposals')
      .update({
        ...proposal,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar proposta:', error);
      throw new Error(error.message);
    }

    return data as Proposal;
  },

  // Excluir proposta
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('proposals')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir proposta:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Enviar proposta
  async send(id: string): Promise<Proposal | null> {
    return this.update(id, { status: 'sent' });
  },

  // Marcar como visualizada
  async markViewed(id: string): Promise<Proposal | null> {
    return this.update(id, { status: 'viewed' });
  },

  // Aceitar proposta
  async accept(id: string): Promise<Proposal | null> {
    return this.update(id, {
      status: 'accepted',
      accepted_date: new Date().toISOString().split('T')[0],
    });
  },

  // Rejeitar proposta
  async reject(id: string): Promise<Proposal | null> {
    return this.update(id, { status: 'rejected' });
  },

  // Buscar propostas por empresa
  async getByCompany(companyId: string): Promise<ProposalWithRelations[]> {
    return this.list({ company_id: companyId });
  },

  // Buscar propostas pendentes
  async getPending(): Promise<ProposalWithRelations[]> {
    const proposals = await this.list();
    return proposals.filter((p) => ['sent', 'viewed'].includes(p.status));
  },

  // Calcular totais de uma proposta
  calculateTotals(items: ProposalItem[], discount: number = 0, taxRate: number = 0): {
    subtotal: number;
    tax: number;
    total: number;
  } {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const discountedSubtotal = subtotal - discount;
    const tax = discountedSubtotal * (taxRate / 100);
    const total = discountedSubtotal + tax;

    return { subtotal, tax, total };
  },

  // Estatísticas
  async getStats(): Promise<{
    total: number;
    draft: number;
    sent: number;
    accepted: number;
    rejected: number;
    totalValue: number;
  }> {
    try {
      const orgId = await getOrganizationId();

      const { data, error } = await supabase
        .from('proposals')
        .select('status, total')
        .eq('organization_id', orgId);

      if (error) {
        console.error('Erro ao buscar estatísticas:', error);
        return { total: 0, draft: 0, sent: 0, accepted: 0, rejected: 0, totalValue: 0 };
      }

      const proposals = data || [];

      return {
        total: proposals.length,
        draft: proposals.filter(p => p.status === 'draft').length,
        sent: proposals.filter(p => p.status === 'sent' || p.status === 'viewed').length,
        accepted: proposals.filter(p => p.status === 'accepted').length,
        rejected: proposals.filter(p => p.status === 'rejected').length,
        totalValue: proposals
          .filter(p => p.status === 'accepted')
          .reduce((sum, p) => sum + (Number(p.total) || 0), 0),
      };
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      return { total: 0, draft: 0, sent: 0, accepted: 0, rejected: 0, totalValue: 0 };
    }
  },
};
