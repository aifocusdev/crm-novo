import { CONFIG } from 'src/global-config';

import { CategoriesListView } from 'src/sections/financial/categories/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Categorias - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <CategoriesListView />;
}
