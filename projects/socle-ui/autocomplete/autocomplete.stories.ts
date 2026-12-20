import type { Meta, StoryObj } from '@storybook/angular';
import { AutocompleteComponent } from './autocomplete.component';

const meta: Meta<AutocompleteComponent> = {
  title: 'Saisie/Recherche avec suggestions',
  component: AutocompleteComponent,
  args: {
    options: [
      { value: 'pommes', label: 'Pommes', hint: 'Fruits' },
      { value: 'poires', label: 'Poires', hint: 'Fruits' },
      { value: 'pates', label: 'Pâtes', hint: 'Épicerie' },
      { value: 'pain', label: 'Pain', hint: 'Boulangerie' },
    ],
    placeholder: 'Ajouter un ingrédient…',
    icon: 'bx-search',
    createLabel: 'Créer',
    freeText: true,
    value: '',
  },
};

export default meta;
type Story = StoryObj<AutocompleteComponent>;

export const Simple: Story = {};
