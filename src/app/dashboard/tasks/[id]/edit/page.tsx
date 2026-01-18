import { use } from 'react';

import { CONFIG } from 'src/global-config';

import { TaskEditView } from 'src/sections/tasks/view';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Tarefa | Dashboard - ${CONFIG.appName}` };

type Props = {
  params: Promise<{ id: string }>;
};

export default function Page({ params }: Props) {
  const { id } = use(params);

  return <TaskEditView id={id} />;
}
