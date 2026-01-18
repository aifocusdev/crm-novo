import { CONFIG } from 'src/global-config';

import { ProposalTemplateListView } from 'src/sections/proposals/templates';

// ----------------------------------------------------------------------

export const metadata = { title: `Modelos de Propostas | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ProposalTemplateListView />;
}
