import type { Meta, StoryObj } from '@storybook/angular';
import { SparkBarsComponent } from './spark-bars.component';

const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const meta: Meta<SparkBarsComponent> = {
  title: 'Graphiques/Barres et courbes',
  component: SparkBarsComponent,
  args: {
    values: [3, 5, 2, 6, 4, 8, 7],
    labels: days,
    height: 140,
    tone: 'accent',
    highlightLast: true,
    unit: 'tâches',
    scale: true,
    gridLines: 3,
    yTitle: 'Tâches',
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['accent', 'success', 'warning', 'danger'],
    },
  },
};

export default meta;
type Story = StoryObj<SparkBarsComponent>;

export const Barres: Story = {};

export const Empilees: Story = {
  name: 'Séries empilées',
  args: {
    values: [],
    series: [
      { label: 'Travail', color: '#3b82f6', values: [2, 3, 1, 4, 2, 0, 0] },
      { label: 'Maison', color: '#22c55e', values: [1, 2, 1, 2, 2, 5, 4] },
    ],
    highlightLast: false,
  },
};

export const Courbe: Story = {
  name: 'Courbe avec zone cible',
  args: {
    values: [],
    lines: [
      {
        label: 'Poids',
        color: '#f97316',
        values: [72.4, 72.1, 71.9, 72.2, 71.6, 71.4, 71.2],
      },
    ],
    unit: 'kg',
    floor: 70,
    ceiling: 74,
    decimals: 1,
    bands: [{ from: 70.5, to: 71.5, color: '#22c55e', label: 'Objectif' }],
    yTitle: 'kg',
  },
};

export const Vide: Story = {
  args: { values: [], emptyText: 'Aucune tâche cette semaine' },
};

export const Chargement: Story = {
  args: { loading: true },
};
