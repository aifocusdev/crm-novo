import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { TemplateEditView } from 'src/sections/contracts/templates/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Modelo de Contrato | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <TemplateEditView id={id} />;
}
