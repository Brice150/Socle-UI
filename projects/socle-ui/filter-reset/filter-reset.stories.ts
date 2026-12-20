import type { Meta, StoryObj } from '@storybook/angular';
import { FilterResetComponent } from './filter-reset.component';

const meta: Meta<FilterResetComponent> = {
  title: 'Filtres/Réinitialiser',
  component: FilterResetComponent,
  args: { count: 3 },
};

export default meta;
export const Simple: StoryObj<FilterResetComponent> = {};
