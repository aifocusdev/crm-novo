import { CONFIG } from 'src/global-config';

import { TemplateListView } from 'src/sections/contracts/templates/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Modelos de Contratos | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <TemplateListView />;
}
