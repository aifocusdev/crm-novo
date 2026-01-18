'use client';

import type { Theme, SxProps } from '@mui/material/styles';
import type { ICalendarEvent, ICalendarFilters } from 'src/types/calendar';

import { startTransition } from 'react';
import Calendar from '@fullcalendar/react';
import listPlugin from '@fullcalendar/list';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useBoolean, useSetState } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';

import { fIsAfter, fIsBetween } from 'src/utils/format-time';

import { DashboardContent } from 'src/layouts/dashboard';
import { updateEvent, useGetEvents, refreshEvents } from 'src/actions/calendar';

import { Iconify } from 'src/components/iconify';

import { signInWithOAuth } from 'src/auth/context/supabase/action';

import { CalendarRoot } from '../styles';
import { useEvent } from '../hooks/use-event';
import { CalendarForm } from '../calendar-form';
import { useCalendar } from '../hooks/use-calendar';
import { CalendarToolbar } from '../calendar-toolbar';
import { CalendarFilters } from '../calendar-filters';
import { CalendarFiltersResult } from '../calendar-filters-result';

// ----------------------------------------------------------------------

// Google Calendar colors for the app
const GOOGLE_CALENDAR_COLOR_OPTIONS = [
  '#a4bdfc', // Lavender
  '#7ae7bf', // Sage
  '#dbadff', // Grape
  '#ff887c', // Flamingo
  '#fbd75b', // Banana
  '#ffb878', // Tangerine
  '#46d6db', // Peacock
  '#e1e1e1', // Graphite
  '#5484ed', // Blueberry
  '#51b749', // Basil
  '#dc2127', // Tomato
];

// ----------------------------------------------------------------------

export function CalendarView() {
  const theme = useTheme();

  const openFilters = useBoolean();

  const { events, eventsLoading, isConnected } = useGetEvents();

  const filters = useSetState<ICalendarFilters>({ colors: [], startDate: null, endDate: null });
  const { state: currentFilters } = filters;

  const dateError = fIsAfter(currentFilters.startDate, currentFilters.endDate);

  const {
    calendarRef,
    /********/
    view,
    title,
    /********/
    onDropEvent,
    onChangeView,
    onSelectRange,
    onClickEvent,
    onResizeEvent,
    onDateNavigation,
    /********/
    openForm,
    onOpenForm,
    onCloseForm,
    /********/
    selectedRange,
    selectedEventId,
    /********/
    onClickEventInFilters,
  } = useCalendar();

  const currentEvent = useEvent(events, selectedEventId, selectedRange, openForm);

  const canReset =
    currentFilters.colors.length > 0 || (!!currentFilters.startDate && !!currentFilters.endDate);

  const dataFiltered = applyFilter({
    inputData: events,
    filters: currentFilters,
    dateError,
  });

  const flexStyles: SxProps<Theme> = {
    flex: '1 1 auto',
    display: 'flex',
    flexDirection: 'column',
  };

  const handleConnectGoogle = async () => {
    try {
      await signInWithOAuth('google');
    } catch (error) {
      console.error('Error connecting to Google:', error);
    }
  };

  const handleRefresh = async () => {
    await refreshEvents();
  };

  const renderConnectionAlert = () => {
    if (eventsLoading) return null;

    if (!isConnected) {
      return (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={handleConnectGoogle}>
              Conectar
            </Button>
          }
        >
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
            Calendário não conectado
          </Typography>
          <Typography variant="body2">
            Conecte sua conta Google para sincronizar seus eventos do Google Calendar.
          </Typography>
        </Alert>
      );
    }

    return null;
  };

  const renderGoogleCalendarBadge = () => {
    if (!isConnected) return null;

    return (
      <Stack direction="row" alignItems="center" spacing={1}>
        <Chip
          size="small"
          icon={<Iconify icon={'logos:google-calendar' as any} width={16} />}
          label="Google Calendar"
          color="success"
          variant="soft"
        />
        <Button
          size="small"
          variant="soft"
          onClick={handleRefresh}
          startIcon={<Iconify icon={'solar:refresh-bold' as any} width={18} />}
        >
          Atualizar
        </Button>
      </Stack>
    );
  };

  const renderCreateFormDialog = () => (
    <Dialog
      fullWidth
      maxWidth="xs"
      open={openForm}
      onClose={onCloseForm}
      transitionDuration={{
        enter: theme.transitions.duration.shortest,
        exit: theme.transitions.duration.shortest - 80,
      }}
      slotProps={{
        paper: {
          sx: {
            display: 'flex',
            overflow: 'hidden',
            flexDirection: 'column',
            '& form': { ...flexStyles, minHeight: 0 },
          },
        },
      }}
    >
      <DialogTitle sx={{ minHeight: 76 }}>
        {openForm && <> {currentEvent?.id ? 'Editar' : 'Adicionar'} evento</>}
      </DialogTitle>

      <CalendarForm
        currentEvent={currentEvent}
        colorOptions={GOOGLE_CALENDAR_COLOR_OPTIONS}
        onClose={onCloseForm}
        isConnected={isConnected}
      />
    </Dialog>
  );

  const renderFiltersDrawer = () => (
    <CalendarFilters
      events={events}
      filters={filters}
      canReset={canReset}
      dateError={dateError}
      open={openFilters.value}
      onClose={openFilters.onFalse}
      onClickEvent={onClickEventInFilters}
      colorOptions={GOOGLE_CALENDAR_COLOR_OPTIONS}
    />
  );

  const renderResults = () => (
    <CalendarFiltersResult
      filters={filters}
      totalResults={dataFiltered.length}
      sx={{ mb: { xs: 3, md: 5 } }}
    />
  );

  return (
    <>
      <DashboardContent maxWidth="xl" sx={{ ...flexStyles }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: { xs: 3, md: 5 },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography variant="h4">Calendário</Typography>
            {renderGoogleCalendarBadge()}
          </Stack>
          <Button
            variant="contained"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={onOpenForm}
            disabled={!isConnected}
          >
            Adicionar evento
          </Button>
        </Box>

        {renderConnectionAlert()}

        {canReset && renderResults()}

        <Card sx={{ ...flexStyles, minHeight: '50vh' }}>
          <CalendarRoot sx={{ ...flexStyles }}>
            <CalendarToolbar
              view={view}
              title={title}
              canReset={canReset}
              loading={eventsLoading}
              onChangeView={onChangeView}
              onDateNavigation={onDateNavigation}
              onOpenFilters={openFilters.onTrue}
              viewOptions={[
                { value: 'dayGridMonth', label: 'Mês', icon: 'mingcute:calendar-month-line' },
                { value: 'timeGridWeek', label: 'Semana', icon: 'mingcute:calendar-week-line' },
                { value: 'timeGridDay', label: 'Dia', icon: 'mingcute:calendar-day-line' },
                { value: 'listWeek', label: 'Agenda', icon: 'custom:calendar-agenda-outline' },
              ]}
            />

            <Calendar
              weekends
              editable={isConnected}
              droppable={isConnected}
              selectable={isConnected}
              allDayMaintainDuration
              eventResizableFromStart
              firstDay={1}
              aspectRatio={3}
              dayMaxEvents={3}
              eventMaxStack={2}
              rerenderDelay={10}
              headerToolbar={false}
              eventDisplay="block"
              ref={calendarRef}
              initialView={view}
              events={dataFiltered}
              select={isConnected ? onSelectRange : undefined}
              eventClick={onClickEvent}
              businessHours={{
                daysOfWeek: [1, 2, 3, 4, 5], // Mon-Fri
              }}
              eventDrop={(arg) => {
                if (isConnected) {
                  startTransition(() => {
                    onDropEvent(arg, updateEvent);
                  });
                }
              }}
              eventResize={(arg) => {
                if (isConnected) {
                  startTransition(() => {
                    onResizeEvent(arg, updateEvent);
                  });
                }
              }}
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
            />
          </CalendarRoot>
        </Card>
      </DashboardContent>

      {renderCreateFormDialog()}
      {renderFiltersDrawer()}
    </>
  );
}

// ----------------------------------------------------------------------

type ApplyFilterProps = {
  dateError: boolean;
  filters: ICalendarFilters;
  inputData: ICalendarEvent[];
};

function applyFilter({ inputData, filters, dateError }: ApplyFilterProps) {
  const { colors, startDate, endDate } = filters;

  const stabilizedThis = inputData.map((el, index) => [el, index] as const);

  inputData = stabilizedThis.map((el) => el[0]);

  if (colors.length) {
    inputData = inputData.filter((event) => colors.includes(event.color as string));
  }

  if (!dateError) {
    if (startDate && endDate) {
      inputData = inputData.filter((event) => fIsBetween(event.start, startDate, endDate));
    }
  }

  return inputData;
}
