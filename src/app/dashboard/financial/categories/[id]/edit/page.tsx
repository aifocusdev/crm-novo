import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { CategoryEditView } from 'src/sections/financial/categories/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Categoria - Financeiro | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <CategoryEditView id={id} />;
}
