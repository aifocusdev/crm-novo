'use client';

import type {
  MonthlyData,
  CategoryStats,
  FinancialStats,
  TransactionFilters,
  FinancialTransaction,
  TransactionWithDetails,
  FinancialTransactionInsert,
  FinancialTransactionUpdate,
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
// FINANCIAL TRANSACTIONS API SERVICE
// =====================================================

export const financialTransactionsApi = {
  // Listar todas as transações
  async list(filters?: TransactionFilters): Promise<TransactionWithDetails[]> {
    let query = supabase
      .from('financial_transactions')
      .select(
        `
        *,
        category:financial_categories(*),
        account:financial_accounts(*)
      `
      )
      .order('transaction_date', { ascending: false });

    // Aplicar filtros
    if (filters?.type) {
      query = query.eq('type', filters.type);
    }

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.category_id) {
      query = query.eq('category_id', filters.category_id);
    }

    if (filters?.account_id) {
      query = query.eq('account_id', filters.account_id);
    }

    if (filters?.start_date) {
      query = query.gte('transaction_date', filters.start_date);
    }

    if (filters?.end_date) {
      query = query.lte('transaction_date', filters.end_date);
    }

    if (filters?.search) {
      query = query.ilike('description', `%${filters.search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Processar dados para incluir nomes
    const processedData = data?.map((item: any) => ({
      ...item,
      categoryName: item.category?.name,
      accountName: item.account?.name,
    })) || [];

    return processedData;
  },

  // Buscar transação por ID
  async getById(id: string): Promise<TransactionWithDetails | null> {
    const { data, error } = await supabase
      .from('financial_transactions')
      .select(
        `
        *,
        category:financial_categories(*),
        account:financial_accounts(*)
      `
      )
      .eq('id', id)
      .single();

    if (error) throw error;

    if (data) {
      return {
        ...data,
        categoryName: (data as any).category?.name,
        accountName: (data as any).account?.name,
      };
    }

    return null;
  },

  // Criar nova transação
  async create(transaction: Omit<FinancialTransactionInsert, 'organization_id'>): Promise<FinancialTransaction> {
    const organizationId = await getOrganizationId();

    const { data, error } = await supabase
      .from('financial_transactions')
      .insert([{
        ...transaction,
        organization_id: organizationId,
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating transaction:', error);
      throw new Error(error.message || 'Erro ao criar transação');
    }
    return data;
  },

  // Atualizar transação
  async update(id: string, updates: FinancialTransactionUpdate): Promise<FinancialTransaction> {
    const { data, error } = await supabase
      .from('financial_transactions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating transaction:', error);
      throw new Error(error.message || 'Erro ao atualizar transação');
    }
    return data;
  },

  // Deletar transação
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('financial_transactions').delete().eq('id', id);

    if (error) throw error;
  },

  // Marcar como paga
  async markAsPaid(id: string): Promise<FinancialTransaction> {
    return this.update(id, {
      status: 'paid',
      paid_date: new Date().toISOString().split('T')[0],
    });
  },

  // Cancelar transação
  async cancel(id: string): Promise<FinancialTransaction> {
    return this.update(id, { status: 'cancelled' });
  },

  // Obter estatísticas financeiras
  async getStats(filters?: { start_date?: string; end_date?: string }): Promise<FinancialStats> {
    let query = supabase
      .from('financial_transactions')
      .select('type, amount, status');

    if (filters?.start_date) {
      query = query.gte('transaction_date', filters.start_date);
    }

    if (filters?.end_date) {
      query = query.lte('transaction_date', filters.end_date);
    }

    const { data, error } = await query;

    if (error) throw error;

    const stats: FinancialStats = {
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      accountsBalance: 0,
      pendingIncome: 0,
      pendingExpense: 0,
    };

    data?.forEach((transaction: any) => {
      const amount = Number(transaction.amount) || 0;

      if (transaction.type === 'income' && transaction.status === 'paid') {
        stats.totalIncome += amount;
      } else if (transaction.type === 'expense' && transaction.status === 'paid') {
        stats.totalExpense += amount;
      }

      if (transaction.type === 'income' && transaction.status === 'pending') {
        stats.pendingIncome += amount;
      } else if (transaction.type === 'expense' && transaction.status === 'pending') {
        stats.pendingExpense += amount;
      }
    });

    stats.balance = stats.totalIncome - stats.totalExpense;

    return stats;
  },

  // Obter estatísticas por categoria
  async getStatsByCategory(
    type: 'income' | 'expense',
    filters?: { start_date?: string; end_date?: string }
  ): Promise<CategoryStats[]> {
    let query = supabase
      .from('financial_transactions')
      .select(
        `
        amount,
        category:financial_categories(id, name, color)
      `
      )
      .eq('type', type)
      .eq('status', 'paid');

    if (filters?.start_date) {
      query = query.gte('transaction_date', filters.start_date);
    }

    if (filters?.end_date) {
      query = query.lte('transaction_date', filters.end_date);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Agrupar por categoria
    const categoryMap = new Map<string, CategoryStats>();

    data?.forEach((transaction: any) => {
      const category = transaction.category;
      if (!category) return;

      const categoryId = category.id;
      const amount = Number(transaction.amount) || 0;

      if (categoryMap.has(categoryId)) {
        const existing = categoryMap.get(categoryId)!;
        existing.total += amount;
        existing.count += 1;
      } else {
        categoryMap.set(categoryId, {
          category_id: categoryId,
          category_name: category.name,
          total: amount,
          count: 1,
          color: category.color,
        });
      }
    });

    return Array.from(categoryMap.values()).sort((a, b) => b.total - a.total);
  },

  // Obter dados mensais para gráfico
  async getMonthlyData(year?: number): Promise<MonthlyData[]> {
    const currentYear = year || new Date().getFullYear();
    const startDate = `${currentYear}-01-01`;
    const endDate = `${currentYear}-12-31`;

    const { data, error } = await supabase
      .from('financial_transactions')
      .select('transaction_date, type, amount')
      .eq('status', 'paid')
      .gte('transaction_date', startDate)
      .lte('transaction_date', endDate);

    if (error) throw error;

    // Agrupar por mês
    const monthlyMap = new Map<string, MonthlyData>();
    const monthNames = [
      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
    ];

    // Inicializar todos os meses
    for (let i = 0; i < 12; i++) {
      monthlyMap.set(monthNames[i], {
        month: monthNames[i],
        income: 0,
        expense: 0,
      });
    }

    // Preencher com dados
    data?.forEach((transaction: any) => {
      const date = new Date(transaction.transaction_date);
      const monthName = monthNames[date.getMonth()];
      const amount = Number(transaction.amount) || 0;

      const monthData = monthlyMap.get(monthName)!;

      if (transaction.type === 'income') {
        monthData.income += amount;
      } else if (transaction.type === 'expense') {
        monthData.expense += amount;
      }
    });

    return Array.from(monthlyMap.values());
  },
};
