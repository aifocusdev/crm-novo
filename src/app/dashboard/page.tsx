import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { OverviewCRMView } from 'src/sections/overview/crm/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <OverviewCRMView />;
}
