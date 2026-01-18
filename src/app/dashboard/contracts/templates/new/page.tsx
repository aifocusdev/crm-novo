import { CONFIG } from 'src/global-config';

import { TemplateCreateView } from 'src/sections/contracts/templates/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Novo Modelo de Contrato | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <TemplateCreateView />;
}
