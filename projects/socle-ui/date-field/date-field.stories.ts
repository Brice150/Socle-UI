import type { Meta, StoryObj } from '@storybook/angular';
import { DateFieldComponent } from './date-field.component';

const meta: Meta<DateFieldComponent> = {
  title: 'Saisie/Date',
  component: DateFieldComponent,
  args: {
    label: 'Échéance',
    hint: 'Au format jj/mm/aaaa',
    min: '2026-01-01',
    max: '2027-12-31',
    width: '14rem',
    value: '2026-12-24',
  },
};

export default meta;
export const Simple: StoryObj<DateFieldComponent> = {};
