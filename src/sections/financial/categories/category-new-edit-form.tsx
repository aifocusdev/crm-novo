'use client';

import type { FinancialCategory } from 'src/types/financial';

import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useMemo, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { financialCategoriesApi } from 'src/services/financial';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

export type CategoryNewEditFormProps = {
  currentCategory?: FinancialCategory;
};

export const CategorySchema = zod.object({
  name: zod.string().min(1, { message: 'Nome é obrigatório!' }),
  type: zod.enum(['income', 'expense']),
  color: zod.string().optional(),
  icon: zod.string().optional(),
  is_active: zod.boolean().optional(),
});

export type CategorySchemaType = zod.infer<typeof CategorySchema>;

// ----------------------------------------------------------------------

const COLORS = [
  '#1890FF', // Blue
  '#52C41A', // Green
  '#FA8C16', // Orange
  '#EB2F96', // Pink
  '#722ED1', // Purple
  '#13C2C2', // Cyan
  '#FAAD14', // Gold
  '#F5222D', // Red
];

const ICONS = [
  'mdi:tag',
  'mdi:food',
  'mdi:home',
  'mdi:car',
  'mdi:shopping',
  'mdi:medical-bag',
  'mdi:school',
  'mdi:briefcase',
  'mdi:cash',
  'mdi:credit-card',
  'mdi:chart-line',
  'mdi:gift',
];

// ----------------------------------------------------------------------

export function CategoryNewEditForm({ currentCategory }: CategoryNewEditFormProps) {
  const router = useRouter();

  const defaultValues = useMemo(
    () => ({
      name: currentCategory?.name || '',
      type: (currentCategory?.type as 'income' | 'expense') || 'expense',
      color: currentCategory?.color || COLORS[0],
      icon: currentCategory?.icon || ICONS[0],
      is_active: currentCategory?.is_active ?? true,
    }),
    [currentCategory]
  );

  const methods = useForm<CategorySchemaType>({
    mode: 'all',
    resolver: zodResolver(CategorySchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const selectedColor = watch('color');
  const selectedIcon = watch('icon');

  useEffect(() => {
    if (currentCategory) {
      reset(defaultValues);
    }
  }, [currentCategory, defaultValues, reset]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentCategory) {
        await financialCategoriesApi.update(currentCategory.id, data as any);
        toast.success('Categoria atualizada com sucesso!');
      } else {
        await financialCategoriesApi.create(data as any);
        toast.success('Categoria criada com sucesso!');
      }
      router.push(paths.dashboard.financial.categories.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar categoria!');
    }
  });

  const renderDetails = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Informações da Categoria</Typography>

        <Box
          columnGap={2}
          rowGap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          <Field.Text name="name" label="Nome da Categoria *" />

          <Field.Select
            name="type"
            label="Tipo *"
            slotProps={{
              select: { native: true },
            }}
          >
            <option value="income">Receita</option>
            <option value="expense">Despesa</option>
          </Field.Select>
        </Box>

        <Field.Switch name="is_active" label="Categoria Ativa" />
      </Stack>
    </Card>
  );

  const renderCustomization = (
    <Card>
      <Stack spacing={3} sx={{ p: 3 }}>
        <Typography variant="h6">Personalização</Typography>

        {/* Color Picker */}
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Cor
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {COLORS.map((color) => (
              <Box
                key={color}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: color,
                  cursor: 'pointer',
                  border: (theme) =>
                    selectedColor === color
                      ? `3px solid ${theme.palette.text.primary}`
                      : '2px solid transparent',
                  transition: 'all 0.2s',
                  '&:hover': {
                    transform: 'scale(1.1)',
                  },
                }}
                onClick={() => methods.setValue('color', color)}
              />
            ))}
          </Box>
        </Box>

        {/* Icon Picker */}
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Ícone
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {ICONS.map((icon) => (
              <Box
                key={icon}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: 'background.neutral',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: (theme) =>
                    selectedIcon === icon
                      ? `2px solid ${theme.palette.primary.main}`
                      : '2px solid transparent',
                  transition: 'all 0.2s',
                  '&:hover': {
                    transform: 'scale(1.1)',
                  },
                }}
                onClick={() => methods.setValue('icon', icon)}
              >
                <Box
                  component="span"
                  className={icon}
                  sx={{ fontSize: 24, color: 'text.primary' }}
                />
              </Box>
            ))}
          </Box>
        </Box>

        {/* Preview */}
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 2 }}>
            Prévia
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 1.5,
                bgcolor: selectedColor || COLORS[0],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Box
                component="span"
                className={selectedIcon || ICONS[0]}
                sx={{ fontSize: 24, color: 'white' }}
              />
            </Box>
            <Typography variant="h6">{watch('name') || 'Nome da Categoria'}</Typography>
          </Box>
        </Box>
      </Stack>
    </Card>
  );

  const renderActions = (
    <Stack direction="row" spacing={2} justifyContent="flex-end">
      <Button
        variant="outlined"
        color="inherit"
        onClick={() => router.push(paths.dashboard.financial.categories.root)}
      >
        Cancelar
      </Button>

      <LoadingButton type="submit" variant="contained" loading={isSubmitting}>
        {currentCategory ? 'Salvar Alterações' : 'Criar Categoria'}
      </LoadingButton>
    </Stack>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 12 }}>
          <Stack spacing={3}>
            {renderDetails}
            {renderCustomization}
            {renderActions}
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}
