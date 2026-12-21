import type { Meta, StoryObj } from '@storybook/angular';
import { SegmentedComponent } from './segmented.component';

const meta: Meta<SegmentedComponent> = {
  title: 'Saisie/Choix segmenté',
  component: SegmentedComponent,
  args: {
    label: 'Période',
    options: [
      { value: 'semaine', label: 'Semaine', icon: 'bx-calendar-week' },
      { value: 'mois', label: 'Mois', icon: 'bx-calendar-alt' },
      { value: 'annee', label: 'Année', icon: 'bx-calendar' },
    ],
    block: false,
    value: 'mois',
  },
};

export default meta;
export const Simple: StoryObj<SegmentedComponent> = {};
