// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
};

// ----------------------------------------------------------------------

export const paths = {
  // PAGES
  faqs: '/faqs',
  page404: '/error/404',
  page500: '/error/500',
  // AUTH
  auth: {
    supabase: {
      signIn: `${ROOTS.AUTH}/supabase/sign-in`,
      verify: `${ROOTS.AUTH}/supabase/verify`,
      signUp: `${ROOTS.AUTH}/supabase/sign-up`,
      updatePassword: `${ROOTS.AUTH}/supabase/update-password`,
      resetPassword: `${ROOTS.AUTH}/supabase/reset-password`,
    },
    // Outros métodos de autenticação (desabilitados - redirecionam para Supabase)
    jwt: {
      signIn: `${ROOTS.AUTH}/supabase/sign-in`,
      signUp: `${ROOTS.AUTH}/supabase/sign-up`,
    },
    firebase: {
      signIn: `${ROOTS.AUTH}/supabase/sign-in`,
      signUp: `${ROOTS.AUTH}/supabase/sign-up`,
      verify: `${ROOTS.AUTH}/supabase/verify`,
      resetPassword: `${ROOTS.AUTH}/supabase/reset-password`,
    },
    amplify: {
      signIn: `${ROOTS.AUTH}/supabase/sign-in`,
      signUp: `${ROOTS.AUTH}/supabase/sign-up`,
      verify: `${ROOTS.AUTH}/supabase/verify`,
      resetPassword: `${ROOTS.AUTH}/supabase/reset-password`,
      updatePassword: `${ROOTS.AUTH}/supabase/update-password`,
    },
    auth0: {
      signIn: `${ROOTS.AUTH}/supabase/sign-in`,
      signUp: `${ROOTS.AUTH}/supabase/sign-up`,
    },
  },
  // DASHBOARD
  dashboard: {
    root: ROOTS.DASHBOARD,
    mail: `${ROOTS.DASHBOARD}/mail`,
    chat: {
      root: `${ROOTS.DASHBOARD}/chat`,
      wahaAdmin: `${ROOTS.DASHBOARD}/chat/waha-admin`,
      settings: `${ROOTS.DASHBOARD}/chat/settings`,
    },
    kanban: `${ROOTS.DASHBOARD}/kanban`,
    calendar: `${ROOTS.DASHBOARD}/calendar`,
    // Tasks
    tasks: {
      root: `${ROOTS.DASHBOARD}/tasks`,
      new: `${ROOTS.DASHBOARD}/tasks/new`,
      details: (id: string) => `${ROOTS.DASHBOARD}/tasks/${id}`,
      edit: (id: string) => `${ROOTS.DASHBOARD}/tasks/${id}/edit`,
    },
    // Contracts
    contracts: {
      root: `${ROOTS.DASHBOARD}/contracts`,
      new: `${ROOTS.DASHBOARD}/contracts/new`,
      details: (id: string) => `${ROOTS.DASHBOARD}/contracts/${id}`,
      edit: (id: string) => `${ROOTS.DASHBOARD}/contracts/${id}/edit`,
      templates: {
        root: `${ROOTS.DASHBOARD}/contracts/templates`,
        new: `${ROOTS.DASHBOARD}/contracts/templates/new`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/contracts/templates/${id}/edit`,
      },
    },
    // Proposals
    proposals: {
      root: `${ROOTS.DASHBOARD}/proposals`,
      new: `${ROOTS.DASHBOARD}/proposals/new`,
      details: (id: string) => `${ROOTS.DASHBOARD}/proposals/${id}`,
      edit: (id: string) => `${ROOTS.DASHBOARD}/proposals/${id}/edit`,
      templates: {
        root: `${ROOTS.DASHBOARD}/proposals/templates`,
        new: `${ROOTS.DASHBOARD}/proposals/templates/new`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/proposals/templates/${id}/edit`,
      },
    },
    // CRM
    crm: {
      root: `${ROOTS.DASHBOARD}/crm`,
      companies: {
        root: `${ROOTS.DASHBOARD}/crm/companies`,
        new: `${ROOTS.DASHBOARD}/crm/companies/new`,
        details: (id: string) => `${ROOTS.DASHBOARD}/crm/companies/${id}`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/crm/companies/${id}/edit`,
      },
      contacts: {
        root: `${ROOTS.DASHBOARD}/crm/contacts`,
        new: `${ROOTS.DASHBOARD}/crm/contacts/new`,
        details: (id: string) => `${ROOTS.DASHBOARD}/crm/contacts/${id}`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/crm/contacts/${id}/edit`,
      },
    },
    // Activities
    activities: {
      root: `${ROOTS.DASHBOARD}/activities`,
    },
    // Financial
    financial: {
      root: `${ROOTS.DASHBOARD}/financial`,
      transactions: {
        root: `${ROOTS.DASHBOARD}/financial/transactions`,
        new: `${ROOTS.DASHBOARD}/financial/transactions/new`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/financial/transactions/${id}/edit`,
      },
      accounts: {
        root: `${ROOTS.DASHBOARD}/financial/accounts`,
        new: `${ROOTS.DASHBOARD}/financial/accounts/new`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/financial/accounts/${id}/edit`,
      },
      categories: {
        root: `${ROOTS.DASHBOARD}/financial/categories`,
        new: `${ROOTS.DASHBOARD}/financial/categories/new`,
        edit: (id: string) => `${ROOTS.DASHBOARD}/financial/categories/${id}/edit`,
      },
      reports: {
        root: `${ROOTS.DASHBOARD}/financial/reports`,
      },
    },
    // User Profile
    profile: {
      root: `${ROOTS.DASHBOARD}/profile`,
      edit: `${ROOTS.DASHBOARD}/profile/edit`,
    },
    // Settings
    settings: {
      root: `${ROOTS.DASHBOARD}/settings`,
      organization: `${ROOTS.DASHBOARD}/settings/organization`,
      notifications: `${ROOTS.DASHBOARD}/settings/notifications`,
      security: `${ROOTS.DASHBOARD}/settings/security`,
      billing: `${ROOTS.DASHBOARD}/settings/billing`,
      team: `${ROOTS.DASHBOARD}/settings/team`,
    },
  },
};
