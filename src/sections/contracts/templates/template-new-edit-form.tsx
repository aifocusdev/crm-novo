'use client';

import type { ContractTemplate, ContractVariable } from 'src/types/contracts';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useMemo, useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { contractTemplatesService } from 'src/services/contracts';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import {
  CONTRACT_VARIABLES,
  CONTRACT_TEMPLATE_CATEGORIES,
  CONTRACT_VARIABLE_CATEGORIES,
} from 'src/types/contracts';

// ----------------------------------------------------------------------

const TemplateSchema = z.object({
  name: z.string().min(1, 'Nome e obrigatorio'),
  description: z.string().optional(),
  category: z.string().optional(),
  content: z.string().min(1, 'Conteudo do modelo e obrigatorio'),
  is_active: z.boolean(),
  is_default: z.boolean(),
});

type TemplateSchemaType = z.infer<typeof TemplateSchema>;

// ----------------------------------------------------------------------

type Props = {
  currentTemplate?: ContractTemplate;
};

export function TemplateNewEditForm({ currentTemplate }: Props) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [variableTab, setVariableTab] = useState(0);

  const defaultValues = useMemo<TemplateSchemaType>(
    () => ({
      name: currentTemplate?.name || '',
      description: currentTemplate?.description || '',
      category: currentTemplate?.category || '',
      content: currentTemplate?.content || getDefaultTemplate(),
      is_active: currentTemplate?.is_active ?? true,
      is_default: currentTemplate?.is_default ?? false,
    }),
    [currentTemplate]
  );

  const methods = useForm<TemplateSchemaType>({
    resolver: zodResolver(TemplateSchema),
    defaultValues,
  });

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const content = watch('content');

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (currentTemplate) {
        await contractTemplatesService.update(currentTemplate.id, data);
        toast.success('Modelo atualizado com sucesso!');
      } else {
        await contractTemplatesService.create(data);
        toast.success('Modelo criado com sucesso!');
      }
      router.push(paths.dashboard.contracts.templates.root);
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar modelo');
    }
  });

  const handleInsertVariable = useCallback(
    (variable: ContractVariable) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        // Fallback: append to end
        setValue('content', `${content}${variable.key}`);
        return;
      }

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newContent =
        content.substring(0, start) + variable.key + content.substring(end);
      setValue('content', newContent);

      // Move cursor after inserted variable
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variable.key.length, start + variable.key.length);
      }, 0);
    },
    [content, setValue]
  );

  const currentCategoryVariables = useMemo(() => {
    const categoryValue = CONTRACT_VARIABLE_CATEGORIES[variableTab]?.value;
    return CONTRACT_VARIABLES.filter((v) => v.category === categoryValue);
  }, [variableTab]);

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3}>
        {/* Left Column - Form */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardHeader title="Informacoes do Modelo" />
            <Stack spacing={3} sx={{ p: 3 }}>
              <Field.Text name="name" label="Nome do Modelo" />

              <Field.Text
                name="description"
                label="Descricao (opcional)"
                multiline
                rows={2}
              />

              <Box
                sx={{
                  display: 'grid',
                  gap: 3,
                  gridTemplateColumns: { xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' },
                }}
              >
                <Field.Select name="category" label="Categoria">
                  <MenuItem value="">Selecione...</MenuItem>
                  {CONTRACT_TEMPLATE_CATEGORIES.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Field.Select>

                <Stack direction="row" spacing={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={watch('is_active')}
                        onChange={(e) => setValue('is_active', e.target.checked)}
                      />
                    }
                    label="Ativo"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={watch('is_default')}
                        onChange={(e) => setValue('is_default', e.target.checked)}
                      />
                    }
                    label="Modelo Padrao"
                  />
                </Stack>
              </Box>

              <Divider />

              <Typography variant="subtitle1">Conteudo do Contrato</Typography>

              <Alert severity="info" sx={{ mb: 2 }}>
                Use as variaveis do painel lateral para inserir dados dinamicos no contrato.
                Clique em uma variavel para inseri-la na posicao do cursor.
              </Alert>

              <Field.Text
                name="content"
                label="Conteudo"
                multiline
                rows={20}
                inputRef={textareaRef}
                slotProps={{
                  input: {
                    sx: {
                      fontFamily: 'monospace',
                      fontSize: '0.875rem',
                    },
                  },
                }}
              />
            </Stack>
          </Card>
        </Grid>

        {/* Right Column - Variables & Actions */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            {/* Actions */}
            <Card sx={{ p: 3 }}>
              <Stack spacing={2}>
                <LoadingButton
                  fullWidth
                  type="submit"
                  variant="contained"
                  size="large"
                  loading={isSubmitting}
                >
                  {currentTemplate ? 'Salvar Alteracoes' : 'Criar Modelo'}
                </LoadingButton>

                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  onClick={() => router.push(paths.dashboard.contracts.templates.root)}
                >
                  Cancelar
                </Button>
              </Stack>
            </Card>

            {/* Variables Panel */}
            <Card>
              <CardHeader
                title="Variaveis Disponiveis"
                subheader="Clique para inserir no texto"
              />

              <Tabs
                value={variableTab}
                onChange={(_, v) => setVariableTab(v)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ px: 2, borderBottom: 1, borderColor: 'divider' }}
              >
                {CONTRACT_VARIABLE_CATEGORIES.map((cat, index) => (
                  <Tab
                    key={cat.value}
                    label={cat.label}
                    icon={<Iconify icon={cat.icon} width={18} />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                  />
                ))}
              </Tabs>

              <Box sx={{ p: 2, maxHeight: 400, overflowY: 'auto' }}>
                <Stack spacing={1}>
                  {currentCategoryVariables.map((variable) => (
                    <Paper
                      key={variable.key}
                      onClick={() => handleInsertVariable(variable)}
                      sx={{
                        p: 1.5,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: 'action.hover',
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Chip
                          size="small"
                          label={variable.key}
                          color="primary"
                          variant="soft"
                          sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                        />
                      </Stack>
                      <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>
                        {variable.label}
                      </Typography>
                      {variable.description && (
                        <Typography variant="caption" color="text.secondary">
                          {variable.description}
                        </Typography>
                      )}
                      {variable.example && (
                        <Typography
                          variant="caption"
                          sx={{ display: 'block', color: 'text.disabled', fontStyle: 'italic' }}
                        >
                          Ex: {variable.example}
                        </Typography>
                      )}
                    </Paper>
                  ))}
                </Stack>
              </Box>
            </Card>

            {/* Preview */}
            <Card>
              <CardHeader title="Pre-visualizacao" />
              <Box
                sx={{
                  p: 2,
                  maxHeight: 300,
                  overflowY: 'auto',
                  bgcolor: 'background.neutral',
                  borderRadius: 1,
                  m: 2,
                  mt: 0,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                    '& .variable': {
                      bgcolor: 'primary.lighter',
                      color: 'primary.dark',
                      px: 0.5,
                      borderRadius: 0.5,
                    },
                  }}
                  dangerouslySetInnerHTML={{
                    __html: highlightVariables(content),
                  }}
                />
              </Box>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Form>
  );
}

// Helper function to highlight variables in preview
function highlightVariables(text: string): string {
  if (!text) return '';

  return text.replace(
    /\{\{[^}]+\}\}/g,
    (match) => `<span class="variable">${match}</span>`
  );
}

// Default template content
function getDefaultTemplate(): string {
  return `CONTRATO DE PRESTACAO DE SERVICOS

CONTRATANTE: {{cliente.nome}}, inscrito no CPF/CNPJ sob o n. {{cliente.documento}}, com endereco em {{cliente.endereco}}, {{cliente.cidade}} - {{cliente.estado}}, CEP {{cliente.cep}}, doravante denominado CONTRATANTE.

CONTRATADA: {{empresa.nome}}, inscrita no CNPJ sob o n. {{empresa.cnpj}}, com sede em {{empresa.endereco}}, doravante denominada CONTRATADA.

As partes acima identificadas tem, entre si, justo e acertado o presente Contrato de Prestacao de Servicos, que se regera pelas clausulas seguintes e pelas condicoes descritas no presente.

CLAUSULA PRIMEIRA - DO OBJETO
O presente contrato tem como objeto {{contrato.objeto}}.

CLAUSULA SEGUNDA - DO VALOR E FORMA DE PAGAMENTO
Pela prestacao dos servicos descritos neste contrato, a CONTRATANTE pagara a CONTRATADA o valor de {{valor.total}} ({{valor.extenso}}), a ser pago em {{valor.parcelas}} parcela(s) de {{valor.parcela}}, atraves de {{pagamento.forma}}, com vencimento {{pagamento.vencimento}}.

CLAUSULA TERCEIRA - DO PRAZO
O presente contrato tera vigencia de {{contrato.vigencia}}, com inicio em {{data.inicio}} e termino em {{data.fim}}.

CLAUSULA QUARTA - DAS OBRIGACOES DA CONTRATADA
A CONTRATADA se compromete a:
a) Executar os servicos conforme especificado neste contrato;
b) Cumprir os prazos estabelecidos;
c) Manter sigilo sobre as informacoes confidenciais do CONTRATANTE.

CLAUSULA QUINTA - DAS OBRIGACOES DO CONTRATANTE
O CONTRATANTE se compromete a:
a) Efetuar os pagamentos nas datas acordadas;
b) Fornecer as informacoes necessarias para a execucao dos servicos;
c) Designar um responsavel para acompanhamento.

CLAUSULA SEXTA - DA RESCISAO
O presente contrato podera ser rescindido por qualquer das partes, mediante aviso previo de 30 (trinta) dias, ou imediatamente em caso de descumprimento de qualquer clausula.

CLAUSULA SETIMA - DO FORO
Fica eleito o Foro da Comarca de {{cliente.cidade}} - {{cliente.estado}} para dirimir quaisquer duvidas ou controversias oriundas deste contrato.

E por estarem assim justos e acordados, firmam o presente instrumento em duas vias de igual teor.

{{cliente.cidade}}, {{data.assinatura}}.


_______________________________
{{cliente.nome}}
CONTRATANTE


_______________________________
{{empresa.nome}}
CONTRATADA`;
}
