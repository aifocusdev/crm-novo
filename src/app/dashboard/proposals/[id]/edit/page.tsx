import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { ProposalEditView } from 'src/sections/proposals/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Proposta | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <ProposalEditView id={id} />;
}
