import type { Meta, StoryObj } from '@storybook/angular';
import { SearchFieldComponent } from './search-field.component';

const meta: Meta<SearchFieldComponent> = {
  title: 'Saisie/Recherche',
  component: SearchFieldComponent,
  args: {
    placeholder: 'Rechercher une tâche…',
    label: 'Rechercher',
    shortcut: 'Ctrl+K',
    value: '',
  },
};

export default meta;
export const Simple: StoryObj<SearchFieldComponent> = {};
