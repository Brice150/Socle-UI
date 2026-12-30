import type { Meta, StoryObj } from '@storybook/angular';
import { SelectComponent, type SelectOption } from './select.component';

const countries: SelectOption[] = [
  'France',
  'Belgique',
  'Suisse',
  'Canada',
  'Espagne',
  'Italie',
  'Portugal',
  'Allemagne',
  'Royaume-Uni',
  'Irlande',
  'Pays-Bas',
  'Autriche',
].map((label) => ({ value: label.toLowerCase(), label }));

const meta: Meta<SelectComponent> = {
  title: 'Saisie/Liste déroulante',
  component: SelectComponent,
  args: {
    hint: '',
    error: '',
    disabled: false,
    options: [
      {
        value: 'logement',
        label: 'Logement',
        icon: 'bx-home',
        color: '#3b82f6',
      },
      { value: 'courses', label: 'Courses', icon: 'bx-cart', color: '#22c55e' },
      {
        value: 'loisirs',
        label: 'Loisirs',
        icon: 'bx-joystick',
        color: '#f97316',
      },
    ],
    label: 'Catégorie',
    placeholder: 'Choisir une catégorie',
    searchable: false,
    width: null,
    value: 'courses',
  },
};

export default meta;
type Story = StoryObj<SelectComponent>;

export const Simple: Story = {};

export const AvecRecherche: Story = {
  name: 'Avec recherche (searchable)',
  args: {
    options: countries,
    label: 'Pays',
    placeholder: 'Pays',
    searchable: true,
    searchPlaceholder: 'Rechercher un pays',
    value: '',
    width: '16rem',
  },
};

export const Groupee: Story = {
  name: 'Avec groupes (group)',
  args: {
    options: [
      { value: 'loyer', label: 'Loyer', group: 'Maison' },
      { value: 'energie', label: 'Énergie', group: 'Maison' },
      { value: 'train', label: 'Train', group: 'Transport' },
      { value: 'essence', label: 'Essence', group: 'Transport' },
    ],
    label: 'Dépense',
    value: 'train',
  },
};

export const AvecAide: Story = {
  name: 'Avec aide',
  args: { hint: 'Classe la dépense dans le budget' },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: '', error: 'Choisissez une catégorie' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
