import { CONFIG } from 'src/global-config';

import { ProposalListView } from 'src/sections/proposals/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Propostas | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ProposalListView />;
}
