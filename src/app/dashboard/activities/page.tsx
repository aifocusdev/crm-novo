import { CONFIG } from 'src/global-config';

import { ActivitiesListView } from 'src/sections/activities';

// ----------------------------------------------------------------------

export const metadata = { title: `Atividades | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ActivitiesListView />;
}
