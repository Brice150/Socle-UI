import type { Meta, StoryObj } from '@storybook/angular';
import { InputComponent } from './input.component';

const meta: Meta<InputComponent> = {
  title: 'Saisie/Champ texte',
  component: InputComponent,
  args: {
    disabled: false,
    label: 'Montant',
    placeholder: '0',
    icon: 'bx-euro',
    suffix: '€',
    hint: 'Montant TTC',
    error: '',
    width: null,
    multiline: false,
    autoGrow: false,
    revealable: false,
    value: '',
  },
};

export default meta;
type Story = StoryObj<InputComponent>;

export const Simple: Story = {};

export const AvecErreur: Story = {
  args: { value: 'abc', error: 'Saisissez un nombre' },
};

export const MotDePasse: Story = {
  name: 'Mot de passe (révélable)',
  args: {
    label: 'Mot de passe',
    icon: 'bx-lock-alt',
    suffix: undefined,
    hint: 'Six caractères au minimum',
    revealable: true,
    autocomplete: 'current-password',
  },
};

export const MultiLigne: Story = {
  args: {
    label: 'Note',
    icon: undefined,
    suffix: undefined,
    hint: undefined,
    multiline: true,
    autoGrow: true,
    placeholder: 'Écrire une note…',
  },
};

export const LargeurFixe: Story = {
  name: 'Largeur fixe (width)',
  args: {
    label: 'Code postal',
    icon: undefined,
    suffix: undefined,
    hint: undefined,
    width: '8rem',
    placeholder: '75001',
  },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true, value: '86,40' },
};
