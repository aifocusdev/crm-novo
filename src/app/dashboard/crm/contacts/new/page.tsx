import { CONFIG } from 'src/global-config';

import { ContactCreateView } from 'src/sections/crm/contacts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Novo Contato - CRM | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ContactCreateView />;
}
