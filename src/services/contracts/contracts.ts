'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// TYPES (Baseados na estrutura real do Supabase)
// =====================================================

// Status: draft, pending_signature, active, expired, cancelled, completed
export type ContractStatus = 'draft' | 'pending_signature' | 'active' | 'expired' | 'cancelled' | 'completed';

export interface Contract {
  id: string;
  organization_id: string;
  contract_number: string;
  title: string;
  company_id: string;
  contact_id?: string | null;
  proposal_id?: string | null;
  template_id?: string | null;
  contract_value: number;
  content?: string | null;
  terms?: string | null;
  start_date: string;
  end_date?: string | null;
  signed_date?: string | null;
  status: ContractStatus;
  signature_url?: string | null;
  signed_at?: string | null;
  signed_by?: string | null;
  is_renewable: boolean;
  renewal_reminder_days?: number | null;
  notes?: string | null;
  attachments?: any[] | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContractWithRelations extends Contract {
  company?: { id: string; name: string; logo_url?: string | null } | null;
  contact?: { id: string; first_name: string; last_name: string; email?: string | null } | null;
}

export interface ContractInsert {
  title: string;
  company_id: string;
  contact_id?: string | null;
  proposal_id?: string | null;
  contract_value: number;
  content?: string | null;
  terms?: string | null;
  start_date: string;
  end_date?: string | null;
  status?: ContractStatus;
  is_renewable?: boolean;
  renewal_reminder_days?: number | null;
  notes?: string | null;
}

export interface ContractUpdate {
  title?: string;
  company_id?: string;
  contact_id?: string | null;
  contract_value?: number;
  content?: string | null;
  terms?: string | null;
  start_date?: string;
  end_date?: string | null;
  status?: ContractStatus;
  signed_date?: string | null;
  signed_at?: string | null;
  signed_by?: string | null;
  is_renewable?: boolean;
  renewal_reminder_days?: number | null;
  notes?: string | null;
}

export interface ContractFilters {
  status?: ContractStatus;
  company_id?: string;
  contact_id?: string;
  start_after?: string;
  end_before?: string;
  min_value?: number;
  max_value?: number;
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

async function generateContractNumber(orgId: string): Promise<string> {
  const year = new Date().getFullYear();
  const { count } = await supabase
    .from('contracts')
    .select('*', { count: 'exact', head: true })
    .eq('organization_id', orgId);

  const number = (count || 0) + 1;
  return `CT-${year}-${number.toString().padStart(4, '0')}`;
}

// =====================================================
// CONTRACTS SERVICE
// =====================================================

export const contractsService = {
  // Listar contratos
  async list(filters?: ContractFilters): Promise<ContractWithRelations[]> {
    try {
      const orgId = await getOrganizationId();

      let query = supabase
        .from('contracts')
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

      if (filters?.start_after) {
        query = query.gte('start_date', filters.start_after);
      }

      if (filters?.end_before) {
        query = query.lte('end_date', filters.end_before);
      }

      if (filters?.min_value) {
        query = query.gte('contract_value', filters.min_value);
      }

      if (filters?.max_value) {
        query = query.lte('contract_value', filters.max_value);
      }

      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,contract_number.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erro ao listar contratos:', error);
        return [];
      }

      return (data as ContractWithRelations[]) || [];
    } catch (error) {
      console.error('Erro ao listar contratos:', error);
      return [];
    }
  },

  // Buscar contrato por ID
  async getById(id: string): Promise<ContractWithRelations | null> {
    const { data, error } = await supabase
      .from('contracts')
      .select(`
        *,
        company:crm_companies(id, name, logo_url),
        contact:crm_contacts(id, first_name, last_name, email)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Erro ao buscar contrato:', error);
      return null;
    }

    return data as ContractWithRelations;
  },

  // Criar contrato
  async create(contract: ContractInsert): Promise<Contract | null> {
    try {
      const orgId = await getOrganizationId();
      const { data: { user } } = await supabase.auth.getUser();
      const contractNumber = await generateContractNumber(orgId);

      const { data, error } = await supabase
        .from('contracts')
        .insert({
          ...contract,
          organization_id: orgId,
          contract_number: contractNumber,
          status: contract.status || 'draft',
          is_renewable: contract.is_renewable ?? false,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar contrato:', error);
        throw new Error(error.message);
      }

      return data as Contract;
    } catch (error: any) {
      console.error('Erro ao criar contrato:', error);
      throw error;
    }
  },

  // Atualizar contrato
  async update(id: string, contract: ContractUpdate): Promise<Contract | null> {
    const { data, error } = await supabase
      .from('contracts')
      .update({
        ...contract,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar contrato:', error);
      throw new Error(error.message);
    }

    return data as Contract;
  },

  // Excluir contrato
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('contracts')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Erro ao excluir contrato:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Ativar contrato
  async activate(id: string): Promise<Contract | null> {
    return this.update(id, { status: 'active' });
  },

  // Cancelar contrato
  async cancel(id: string): Promise<Contract | null> {
    return this.update(id, { status: 'cancelled' });
  },

  // Assinar contrato
  async sign(id: string, signedBy: string): Promise<Contract | null> {
    return this.update(id, {
      status: 'active',
      signed_at: new Date().toISOString(),
      signed_date: new Date().toISOString().split('T')[0],
      signed_by: signedBy,
    });
  },

  // Buscar contratos por empresa
  async getByCompany(companyId: string): Promise<ContractWithRelations[]> {
    return this.list({ company_id: companyId });
  },

  // Buscar contratos ativos
  async getActive(): Promise<ContractWithRelations[]> {
    return this.list({ status: 'active' });
  },

  // Buscar contratos expirando em breve
  async getExpiringSoon(days: number = 30): Promise<ContractWithRelations[]> {
    const today = new Date();
    const futureDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);
    return this.list({
      status: 'active',
      end_before: futureDate.toISOString().split('T')[0],
    });
  },

  // Estatísticas
  async getStats(): Promise<{
    total: number;
    active: number;
    draft: number;
    pendingSignature: number;
    expired: number;
    totalValue: number;
  }> {
    try {
      const orgId = await getOrganizationId();

      const { data, error } = await supabase
        .from('contracts')
        .select('status, contract_value')
        .eq('organization_id', orgId);

      if (error) {
        console.error('Erro ao buscar estatísticas:', error);
        return { total: 0, active: 0, draft: 0, pendingSignature: 0, expired: 0, totalValue: 0 };
      }

      const contracts = data || [];

      return {
        total: contracts.length,
        active: contracts.filter(c => c.status === 'active').length,
        draft: contracts.filter(c => c.status === 'draft').length,
        pendingSignature: contracts.filter(c => c.status === 'pending_signature').length,
        expired: contracts.filter(c => c.status === 'expired').length,
        totalValue: contracts
          .filter(c => c.status === 'active')
          .reduce((sum, c) => sum + (Number(c.contract_value) || 0), 0),
      };
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      return { total: 0, active: 0, draft: 0, pendingSignature: 0, expired: 0, totalValue: 0 };
    }
  },
};
