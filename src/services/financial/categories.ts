'use client';

import type {
  CategoryFilters,
  FinancialCategory,
  FinancialCategoryInsert,
  FinancialCategoryUpdate,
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
// FINANCIAL CATEGORIES API SERVICE
// =====================================================

export const financialCategoriesApi = {
  // Listar todas as categorias
  async list(filters?: CategoryFilters): Promise<FinancialCategory[]> {
    let query = supabase
      .from('financial_categories')
      .select('*')
      .order('name', { ascending: true });

    // Aplicar filtros
    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active);
    }

    if (filters?.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Buscar categoria por ID
  async getById(id: string): Promise<FinancialCategory | null> {
    const { data, error } = await supabase
      .from('financial_categories')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  // Criar nova categoria
  async create(category: Omit<FinancialCategoryInsert, 'organization_id'>): Promise<FinancialCategory> {
    const orgId = await getOrganizationId();

    const { data, error } = await supabase
      .from('financial_categories')
      .insert([{ ...category, organization_id: orgId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Atualizar categoria
  async update(id: string, updates: FinancialCategoryUpdate): Promise<FinancialCategory> {
    const { data, error } = await supabase
      .from('financial_categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Deletar categoria
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('financial_categories').delete().eq('id', id);

    if (error) throw error;
  },

  // Ativar/Desativar categoria
  async toggleActive(id: string, is_active: boolean): Promise<FinancialCategory> {
    return this.update(id, { is_active });
  },

  // Buscar categorias por tipo
  async getByType(type: 'income' | 'expense'): Promise<FinancialCategory[]> {
    return this.list({ type, is_active: true });
  },
};
