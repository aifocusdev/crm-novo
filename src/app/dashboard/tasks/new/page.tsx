import { CONFIG } from 'src/global-config';

import { TaskCreateView } from 'src/sections/tasks/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Nova Tarefa | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <TaskCreateView />;
}
