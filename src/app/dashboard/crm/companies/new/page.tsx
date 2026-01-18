import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { CompanyCreateView } from 'src/sections/crm/companies/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Nova Empresa | CRM - ${CONFIG.appName}` };

export default function Page() {
  return <CompanyCreateView />;
}
