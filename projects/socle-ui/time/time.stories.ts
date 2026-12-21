import type { Meta, StoryObj } from '@storybook/angular';
import { TimeComponent } from './time.component';

const meta: Meta<TimeComponent> = {
  title: 'Saisie/Heure',
  component: TimeComponent,
  args: {
    hint: '',
    error: '',
    disabled: false,
    label: 'Rappel',
    minuteStep: 5,
    withSeconds: false,
    withNow: true,
    width: '12rem',
    value: '08:30',
  },
};

export default meta;
type Story = StoryObj<TimeComponent>;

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

export const AvecAide: Story = {
  name: 'Avec aide',
  args: { hint: 'Un rappel par jour' },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: '', error: 'Choisissez une heure' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
