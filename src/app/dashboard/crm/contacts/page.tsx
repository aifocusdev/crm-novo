import { CONFIG } from 'src/global-config';

import { ContactListView } from 'src/sections/crm/contacts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Contatos - CRM | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ContactListView />;
}
