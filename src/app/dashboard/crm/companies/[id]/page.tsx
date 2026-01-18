import type { Metadata } from 'next';

import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { CompanyDetailsView } from 'src/sections/crm/companies/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Detalhes da Empresa | CRM - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <CompanyDetailsView id={id} />;
}
