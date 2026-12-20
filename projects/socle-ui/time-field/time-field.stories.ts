import type { Meta, StoryObj } from '@storybook/angular';
import { TimeFieldComponent } from './time-field.component';

const meta: Meta<TimeFieldComponent> = {
  title: 'Saisie/Heure',
  component: TimeFieldComponent,
  args: {
    label: 'Rappel',
    minuteStep: 5,
    withSeconds: false,
    withNow: true,
    width: '12rem',
    value: '08:30',
  },
};

export default meta;
type Story = StoryObj<TimeFieldComponent>;

export const Simple: Story = {};

export const AvecSecondes: Story = {
  name: 'Durée avec secondes',
  args: {
    label: 'Chrono',
    withSeconds: true,
    withNow: false,
    icon: 'bx-stopwatch',
    value: '00:01:30',
  },
};
