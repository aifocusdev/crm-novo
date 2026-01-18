import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { ContractEditView } from 'src/sections/contracts/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Contrato | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <ContractEditView id={id} />;
}
