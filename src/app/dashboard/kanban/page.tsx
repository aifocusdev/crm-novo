import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { CrmKanbanView } from 'src/sections/kanban/crm-kanban';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Kanban CRM | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <CrmKanbanView />;
}
