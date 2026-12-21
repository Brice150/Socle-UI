import type { Meta, StoryObj } from '@storybook/angular';
import { DateFieldComponent } from './date-field.component';

const meta: Meta<DateFieldComponent> = {
  title: 'Saisie/Date',
  component: DateFieldComponent,
  args: {
    error: '',
    disabled: false,
    label: 'Échéance',
    hint: 'Au format jj/mm/aaaa',
    min: '2026-01-01',
    max: '2027-12-31',
    width: '14rem',
    value: '2026-12-24',
  },
};

export default meta;
type Story = StoryObj<DateFieldComponent>;
export const Simple: Story = {};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: '', error: 'Choisissez une date d’échéance' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
