import type { Meta, StoryObj } from '@storybook/angular';
import { ChartLegendComponent } from './chart-legend.component';

const meta: Meta<ChartLegendComponent> = {
  title: 'Graphiques/Légende',
  component: ChartLegendComponent,
  args: {
    items: [
      { label: 'Logement', value: 920, color: '#3b82f6' },
      { label: 'Alimentation', value: 340, color: '#22c55e' },
      { label: 'Loisirs', value: 120, color: '#f97316' },
    ],
    hidden: ['Loisirs'],
    unit: '€',
    share: true,
    decimals: 0,
  },
};

export default meta;
export const Simple: StoryObj<ChartLegendComponent> = {};
