'use client';

import type { CardProps } from '@mui/material/Card';
import type { ChartOptions } from 'src/components/chart';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';

import { fNumber } from 'src/utils/format-number';

import { Iconify } from 'src/components/iconify';
import { Chart, useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

type Props = CardProps & {
  title: string;
  total: number;
  icon: string;
  chart: {
    series: number;
    colors?: string[];
    options?: ChartOptions;
  };
};

export function CrmWidget({ title, total, icon, chart, sx, ...other }: Props) {
  const theme = useTheme();

  const chartColors = chart.colors ?? [theme.vars.palette.primary.light, theme.vars.palette.primary.main];

  const chartOptions = useChart({
    chart: { sparkline: { enabled: true } },
    stroke: { width: 0 },
    fill: {
      type: 'gradient',
      gradient: {
        colorStops: [
          { offset: 0, color: chartColors[0], opacity: 1 },
          { offset: 100, color: chartColors[1], opacity: 1 },
        ],
      },
    },
    plotOptions: {
      radialBar: {
        hollow: { margin: 0, size: '75%' },
        track: { margin: 0, background: 'transparent' },
        dataLabels: {
          name: { show: false },
          value: { show: false },
        },
      },
    },
    ...chart.options,
  });

  return (
    <Card
      sx={[
        () => ({
          p: 3,
          display: 'flex',
          alignItems: 'center',
          bgcolor: 'primary.darker',
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Chart
        type="radialBar"
        series={[chart.series]}
        options={chartOptions}
        sx={{ width: 80, height: 80 }}
      />

      <Box sx={{ ml: 2 }}>
        <Box
          sx={{
            mb: 1,
            gap: 0.5,
            display: 'flex',
            typography: 'h4',
            alignItems: 'center',
            color: 'common.white',
          }}
        >
          <Iconify icon={icon as any} width={24} />
          {fNumber(total)}
        </Box>
        <Box sx={{ typography: 'body2', color: 'primary.light' }}>{title}</Box>
      </Box>
    </Card>
  );
}
