import { CONFIG } from 'src/global-config';

import { ProposalTemplateCreateView } from 'src/sections/proposals/templates';

// ----------------------------------------------------------------------

export const metadata = { title: `Novo Modelo de Proposta | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ProposalTemplateCreateView />;
}
