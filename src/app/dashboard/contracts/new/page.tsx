import { CONFIG } from 'src/global-config';

import { ContractCreateView } from 'src/sections/contracts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Novo Contrato | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ContractCreateView />;
}
