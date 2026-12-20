import type { Meta, StoryObj } from '@storybook/angular';
import { WeekNavComponent } from './week-nav.component';

const meta: Meta<WeekNavComponent> = {
  title: 'Navigation/Période',
  component: WeekNavComponent,
  args: {
    label: 'Semaine 51',
    range: '15 – 21 décembre 2026',
    unit: 'semaine',
    canPrevious: true,
    canNext: false,
    canReset: true,
  },
  argTypes: { unit: { control: 'inline-radio', options: ['semaine', 'mois'] } },
};

export default meta;
export const Simple: StoryObj<WeekNavComponent> = {};
