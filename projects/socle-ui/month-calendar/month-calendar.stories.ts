import type { Meta, StoryObj } from '@storybook/angular';
import { MonthCalendarComponent } from './month-calendar.component';

const meta: Meta<MonthCalendarComponent> = {
  title: 'Données/Calendrier du mois',
  component: MonthCalendarComponent,
  args: {
    month: new Date(2026, 11, 1),
    selectedDay: 18,
    marks: [
      { day: 3, color: '#22c55e', label: 'Sport' },
      { day: 8, color: '#f97316', label: 'Rendez-vous', icon: 'bx-calendar' },
      { day: 18, color: '#3b82f6', label: 'Anniversaire' },
      { day: 22, color: '#a855f7', label: 'Vacances', bar: 'start' },
      { day: 23, color: '#a855f7', label: 'Vacances', bar: 'middle' },
      { day: 24, color: '#a855f7', label: 'Vacances', bar: 'end' },
    ],
  },
};

export default meta;
export const Simple: StoryObj<MonthCalendarComponent> = {};
