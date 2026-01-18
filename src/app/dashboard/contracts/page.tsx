import { CONFIG } from 'src/global-config';

import { ContractListView } from 'src/sections/contracts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Contratos | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ContractListView />;
}
