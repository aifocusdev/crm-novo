import { CONFIG } from 'src/global-config';

import { FinancialReportsView } from 'src/sections/financial/reports/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Relatórios - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <FinancialReportsView />;
}
