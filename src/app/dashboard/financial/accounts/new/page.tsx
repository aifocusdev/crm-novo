import { CONFIG } from 'src/global-config';

import { AccountCreateView } from 'src/sections/financial/accounts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Nova Conta - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <AccountCreateView />;
}
