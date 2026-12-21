import type { Meta, StoryObj } from '@storybook/angular';
import { SearchComponent } from './search.component';

const meta: Meta<SearchComponent> = {
  title: 'Saisie/Recherche',
  component: SearchComponent,
  args: {
    placeholder: 'Rechercher une tâche…',
    label: 'Rechercher',
    value: '',
  },
};

export default meta;
export const Simple: StoryObj<SearchComponent> = {};
