import type { Metadata } from 'next';

import { CONFIG } from 'src/global-config';

import { ChatView } from 'src/sections/chat/view';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Chat - ${CONFIG.appName}` };

export default function Page() {
  return <ChatView />;
}
