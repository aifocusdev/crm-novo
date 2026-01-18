import { CONFIG } from 'src/global-config';

import { ProfileEditView } from 'src/sections/profile';

// ----------------------------------------------------------------------

export const metadata = { title: `Editar Perfil | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return <ProfileEditView />;
}
