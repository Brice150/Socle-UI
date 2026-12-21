import type { Meta, StoryObj } from '@storybook/angular';
import { DonutChartComponent } from './donut-chart.component';

const meta: Meta<DonutChartComponent> = {
  title: 'Graphiques/Anneau',
  component: DonutChartComponent,
  args: {
    segments: [
      { label: 'Logement', value: 920, color: '#3b82f6' },
      { label: 'Alimentation', value: 340, color: '#22c55e' },
      { label: 'Loisirs', value: 120, color: '#f97316' },
      { label: 'Santé', value: 60, color: '#a855f7' },
    ],
    hiddenLabels: [],
    size: 168,
    thickness: 22,
    unit: '€',
  },
  render: (args) => ({
    props: args,
    template: `<ui-donut-chart [segments]="segments" [hiddenLabels]="hiddenLabels" [size]="size" [thickness]="thickness" [unit]="unit">
      <strong>1 440 €</strong>
    </ui-donut-chart>`,
  }),
};

export default meta;
type Story = StoryObj<DonutChartComponent>;
export const Simple: Story = {};

export const Vide: Story = {
  args: { segments: [], emptyText: 'Aucune dépense ce mois-ci' },
  render: (args) => ({ props: args }),
};

export const Chargement: Story = {
  args: { loading: true },
  render: (args) => ({ props: args }),
};
