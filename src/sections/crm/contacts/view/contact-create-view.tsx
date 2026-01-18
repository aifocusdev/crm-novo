'use client';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ContactNewEditForm } from '../contact-new-edit-form';

// ----------------------------------------------------------------------

export function ContactCreateView() {
  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading="Novo Contato"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'CRM', href: paths.dashboard.crm.root },
          { name: 'Contatos', href: paths.dashboard.crm.contacts.root },
          { name: 'Novo' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <ContactNewEditForm />
    </Container>
  );
}
