import { CONFIG } from 'src/global-config';

import { TaskListView } from 'src/sections/tasks/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Tarefas | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <TaskListView />;
}
