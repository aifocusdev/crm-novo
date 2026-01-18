import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { ContactEditView } from 'src/sections/crm/contacts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Contato - CRM | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <ContactEditView id={id} />;
}
