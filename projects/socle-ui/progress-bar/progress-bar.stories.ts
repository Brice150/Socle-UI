import type { Meta, StoryObj } from '@storybook/angular';
import { ProgressBarComponent } from './progress-bar.component';

const meta: Meta<ProgressBarComponent> = {
  title: 'Retours/Barre de progression',
  component: ProgressBarComponent,
  args: {
    label: 'Espace de stockage',
    value: 3.2,
    max: 5,
    tone: 'accent',
    showLabel: true,
    valueText: '3,2 Go sur 5 Go',
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['accent', 'success', 'warning', 'danger'],
    },
  },
};

export default meta;
type Story = StoryObj<ProgressBarComponent>;

export const Simple: Story = {};
export const Indeterminee: Story = {
  name: 'Indéterminée',
  args: { label: 'Import en cours', value: null, valueText: undefined },
};
export const CouleurLibre: Story = {
  name: 'Couleur libre',
  args: {
    label: 'Objectif épargne',
    value: 62,
    max: 100,
    valueText: undefined,
    color: '#a855f7',
  },
};
