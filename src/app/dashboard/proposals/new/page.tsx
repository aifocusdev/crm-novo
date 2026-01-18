import { CONFIG } from 'src/global-config';

import { ProposalCreateView } from 'src/sections/proposals/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Nova Proposta | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ProposalCreateView />;
}
