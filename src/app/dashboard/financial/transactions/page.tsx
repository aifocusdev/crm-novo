import { CONFIG } from 'src/global-config';

import { TransactionListView } from 'src/sections/financial/transactions/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Transações - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <TransactionListView />;
}
