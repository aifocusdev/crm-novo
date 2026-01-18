import type { Database } from './supabase';

// =====================================================
// FINANCIAL TYPES
// =====================================================

export type FinancialCategory = Database['public']['Tables']['financial_categories']['Row'];
export type FinancialCategoryInsert = Database['public']['Tables']['financial_categories']['Insert'];
export type FinancialCategoryUpdate = Database['public']['Tables']['financial_categories']['Update'];

export type FinancialAccount = Database['public']['Tables']['financial_accounts']['Row'];
export type FinancialAccountInsert = Database['public']['Tables']['financial_accounts']['Insert'];
export type FinancialAccountUpdate = Database['public']['Tables']['financial_accounts']['Update'];

export type FinancialTransaction = Database['public']['Tables']['financial_transactions']['Row'];
export type FinancialTransactionInsert = Database['public']['Tables']['financial_transactions']['Insert'];
export type FinancialTransactionUpdate = Database['public']['Tables']['financial_transactions']['Update'];

// Enums
export type TransactionType = 'income' | 'expense' | 'transfer';
export type TransactionStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';
export type AccountType = 'checking' | 'savings' | 'credit_card' | 'cash' | 'investment';
export type CategoryType = 'income' | 'expense';

// View Models
export type TransactionWithDetails = FinancialTransaction & {
  category?: FinancialCategory;
  account?: FinancialAccount;
  categoryName?: string;
  accountName?: string;
};

// Filtros
export type TransactionFilters = {
  search?: string;
  type?: TransactionType;
  status?: TransactionStatus;
  category_id?: string;
  account_id?: string;
  start_date?: string;
  end_date?: string;
};

export type CategoryFilters = {
  search?: string;
  type?: CategoryType;
  is_active?: boolean;
};

export type AccountFilters = {
  search?: string;
  type?: AccountType;
  is_active?: boolean;
};

// Stats
export type FinancialStats = {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  accountsBalance: number;
  pendingIncome: number;
  pendingExpense: number;
};

export type CategoryStats = {
  category_id: string;
  category_name: string;
  total: number;
  count: number;
  color?: string;
};

// Chart Data
export type MonthlyData = {
  month: string;
  income: number;
  expense: number;
};
