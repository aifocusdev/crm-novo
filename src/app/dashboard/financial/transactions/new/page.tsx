import { CONFIG } from 'src/global-config';

import { TransactionCreateView } from 'src/sections/financial/transactions/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Nova Transação - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <TransactionCreateView />;
}
