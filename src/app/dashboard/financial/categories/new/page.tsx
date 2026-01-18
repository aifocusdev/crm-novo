import { CONFIG } from 'src/global-config';

import { CategoryCreateView } from 'src/sections/financial/categories/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Nova Categoria - Financeiro | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <CategoryCreateView />;
}
