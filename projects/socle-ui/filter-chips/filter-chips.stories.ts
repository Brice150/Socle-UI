import type { Meta, StoryObj } from '@storybook/angular';
import { FilterChipsComponent } from './filter-chips.component';

const meta: Meta<FilterChipsComponent> = {
  title: 'Filtres/Puces de filtre',
  component: FilterChipsComponent,
  args: {
    chips: [
      { value: 'all', label: 'Toutes', count: 24 },
      { value: 'high', label: 'Haute', color: '#f97316', count: 5 },
      { value: 'medium', label: 'Moyenne', color: '#3b82f6', count: 12 },
      { value: 'low', label: 'Faible', color: '#22c55e', count: 7 },
    ],
    scroll: false,
    value: 'all',
  },
};

export default meta;
type Story = StoryObj<FilterChipsComponent>;

export const Simple: Story = {};
