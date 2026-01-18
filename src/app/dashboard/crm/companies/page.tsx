import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { CompanyListView } from 'src/sections/crm/companies/view/company-list-view';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: `Companies | CRM - ${CONFIG.appName}`,
};

export default function Page() {
  return <CompanyListView />;
}
