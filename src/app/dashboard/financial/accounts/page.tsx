import { CONFIG } from 'src/global-config';

import { AccountsListView } from 'src/sections/financial/accounts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Contas - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <AccountsListView />;
}
