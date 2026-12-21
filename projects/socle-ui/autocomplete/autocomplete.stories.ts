import type { Meta, StoryObj } from '@storybook/angular';
import { AutocompleteComponent } from './autocomplete.component';

const meta: Meta<AutocompleteComponent> = {
  title: 'Saisie/Recherche avec suggestions',
  component: AutocompleteComponent,
  args: {
    hint: '',
    error: '',
    disabled: false,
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

export const AvecAide: Story = {
  name: 'Avec aide',
  args: { label: 'Ingrédient', hint: 'Tapez pour filtrer la liste' },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { label: 'Ingrédient', error: 'Cet ingrédient existe déjà' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { label: 'Ingrédient', disabled: true },
};
