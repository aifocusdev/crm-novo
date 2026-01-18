'use client';

import type { FinancialAccount } from 'src/types/financial';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { financialAccountsApi } from 'src/services/financial';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

import { AccountCard } from '../account-card';

// ----------------------------------------------------------------------

export function AccountsListView() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalBalance, setTotalBalance] = useState(0);

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      const [data, balance] = await Promise.all([
        financialAccountsApi.list({ is_active: true }),
        financialAccountsApi.getTotalBalance(),
      ]);
      setAccounts(data);
      setTotalBalance(balance);
    } catch (error) {
      console.error('Error fetching accounts:', error);
      toast.error('Erro ao carregar contas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleEditAccount = useCallback(
    (id: string) => {
      router.push(paths.dashboard.financial.accounts.edit(id));
    },
    [router]
  );

  const handleDeleteAccount = useCallback(
    async (id: string) => {
      try {
        await financialAccountsApi.delete(id);
        toast.success('Conta deletada com sucesso!');
        fetchAccounts();
      } catch (error) {
        console.error('Error deleting account:', error);
        toast.error('Erro ao deletar conta');
      }
    },
    [fetchAccounts]
  );

  const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);

  return (
    <Container maxWidth="xl">
      <CustomBreadcrumbs
        heading="Contas Bancárias"
        links={[
          { name: 'Dashboard', href: paths.dashboard.root },
          { name: 'Financeiro', href: paths.dashboard.financial.root },
          { name: 'Contas' },
        ]}
        action={
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.financial.accounts.new)}
          >
            Nova Conta
          </Button>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {/* Total Balance Card */}
      <Card sx={{ p: 3, mb: 3 }}>
        <Stack spacing={1}>
          <Typography variant="subtitle2" color="text.secondary">
            Saldo Total de Todas as Contas
          </Typography>
          <Typography variant="h3" color="primary.main">
            {formatCurrency(totalBalance)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {accounts.length} {accounts.length === 1 ? 'conta ativa' : 'contas ativas'}
          </Typography>
        </Stack>
      </Card>

      {/* Accounts Grid */}
      {loading ? (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <Typography>Carregando contas...</Typography>
        </Box>
      ) : accounts.length === 0 ? (
        <Card sx={{ p: 5, textAlign: 'center' }}>
          <Iconify icon={'mdi:bank-off' as any} width={64} sx={{ color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Nenhuma conta encontrada
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Crie sua primeira conta bancária para começar
          </Typography>
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => router.push(paths.dashboard.financial.accounts.new)}
            sx={{ mt: 3 }}
          >
            Nova Conta
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {accounts.map((account) => (
            <Grid key={account.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <AccountCard
                account={account}
                onEdit={() => handleEditAccount(account.id)}
                onDelete={() => handleDeleteAccount(account.id)}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
