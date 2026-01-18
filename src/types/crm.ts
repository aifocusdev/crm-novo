import type { Database } from './supabase';

// =====================================================
// CRM TYPES - AI FOCUS COMPANY
// =====================================================

export type Company = Database['public']['Tables']['crm_companies']['Row'];
export type CompanyInsert = Database['public']['Tables']['crm_companies']['Insert'];
export type CompanyUpdate = Database['public']['Tables']['crm_companies']['Update'];

export type Contact = Database['public']['Tables']['crm_contacts']['Row'];
export type ContactInsert = Database['public']['Tables']['crm_contacts']['Insert'];
export type ContactUpdate = Database['public']['Tables']['crm_contacts']['Update'];

// Enums
export type CompanyStatus = 'lead' | 'prospect' | 'customer' | 'inactive';
export type ContactStatus = 'active' | 'inactive' | 'bounced';
export type DocumentType = 'cpf' | 'cnpj';

// View Models para tabelas
export type CompanyWithContacts = Company & {
  contacts: Contact[];
  contactCount?: number;
};

export type ContactWithCompany = Contact & {
  company?: Company;
};

// Filtros
export type CompanyFilters = {
  status?: CompanyStatus;
  industry?: string;
  owner_id?: string;
  search?: string;
  tags?: string[];
};

export type ContactFilters = {
  status?: ContactStatus;
  company_id?: string;
  owner_id?: string;
  search?: string;
  is_decision_maker?: boolean;
};

// Table Row
export type CompanyTableRow = Company & {
  contactCount: number;
  lastActivity?: string;
};

export type ContactTableRow = Contact & {
  companyName?: string;
};
