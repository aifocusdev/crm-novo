'use client';

import type { Contact } from 'src/types/crm';

import { useState, useEffect } from 'react';

import Container from '@mui/material/Container';

import { paths } from 'src/routes/paths';

import { contactsApi } from 'src/services/crm';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { ContactNewEditForm } from '../contact-new-edit-form';

// ----------------------------------------------------------------------

type ContactEditViewProps = {
  id: string;
};

export function ContactEditView({ id }: ContactEditViewProps) {
  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContact = async () => {
      try {
        const data = await contactsApi.getById(id);
        setContact(data);
      } catch (error) {
        console.error('Error fetching contact:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, [id]);

  if (loading) {
    return <Container maxWidth="lg">Carregando...</Container>;
  }

  if (!contact) {
    return <Container maxWidth="lg">Contato não encontrado</Container>;
  }

  const fullName = `${contact.first_name} ${contact.last_name || ''}`.trim();

  return (
    <Container maxWidth="lg">
      <CustomBreadcrumbs
        heading="Editar Contato"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'CRM', href: paths.dashboard.crm.root },
          { name: 'Contatos', href: paths.dashboard.crm.contacts.root },
          { name: fullName },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <ContactNewEditForm currentContact={contact} />
    </Container>
  );
}
