'use client';

import type {
  AccountFilters,
  FinancialAccount,
  FinancialAccountInsert,
  FinancialAccountUpdate,
} from 'src/types/financial';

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
// FINANCIAL ACCOUNTS API SERVICE
// =====================================================

export const financialAccountsApi = {
  // Listar todas as contas
  async list(filters?: AccountFilters): Promise<FinancialAccount[]> {
    let query = supabase
      .from('financial_accounts')
      .select('*')
      .order('created_at', { ascending: false });

    // Aplicar filtros
    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    }

    if (filters?.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,bank_name.ilike.%${filters.search}%`
      );
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Buscar conta por ID
  async getById(id: string): Promise<FinancialAccount | null> {
    const { data, error } = await supabase
      .from('financial_accounts')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  // Criar nova conta
  async create(account: Omit<FinancialAccountInsert, 'organization_id'>): Promise<FinancialAccount> {
    const orgId = await getOrganizationId();

    // Definir saldo atual igual ao saldo inicial
    const accountData = {
      ...account,
      current_balance: account.initial_balance || 0,
      organization_id: orgId,
    };

    const { data, error } = await supabase
      .from('financial_accounts')
      .insert([accountData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar conta
  async update(id: string, updates: FinancialAccountUpdate): Promise<FinancialAccount> {
    const { data, error } = await supabase
      .from('financial_accounts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar conta
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('financial_accounts').delete().eq('id', id);

    if (error) throw error;
  },

  // Ativar/Desativar conta
  async toggleActive(id: string, is_active: boolean): Promise<FinancialAccount> {
    return this.update(id, { is_active });
  },

  // Obter saldo total de todas as contas ativas
  async getTotalBalance(): Promise<number> {
    const { data, error } = await supabase
      .from('financial_accounts')
      .select('current_balance')
      .eq('is_active', true);

    if (error) throw error;

    const total = data?.reduce((sum, account) => sum + (account.current_balance || 0), 0) || 0;
    return total;
  },

  // Atualizar saldo manualmente (ajuste)
  async adjustBalance(id: string, newBalance: number): Promise<FinancialAccount> {
    return this.update(id, { current_balance: newBalance });
  },
};
