import type { Meta, StoryObj } from '@storybook/angular';
import { StatCardComponent } from './stat-card.component';

const meta: Meta<StatCardComponent> = {
  title: 'Données/Carte indicateur',
  component: StatCardComponent,
  args: {
    label: 'Tâches terminées',
    value: '42',
    unit: 'cette semaine',
    hint: '+8 par rapport à la semaine dernière',
    icon: 'bx-check-circle',
    iconColor: '#22c55e',
    ratio: 0.7,
    tone: 'success',
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['accent', 'success', 'warning', 'danger'],
    },
  },
};

export default meta;
type Story = StoryObj<StatCardComponent>;
export const Simple: Story = {};

export const Chargement: Story = {
  args: { loading: true },
};
