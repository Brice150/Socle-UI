import type { Meta, StoryObj } from '@storybook/angular';
import { InputComponent } from './input.component';

const meta: Meta<InputComponent> = {
  title: 'Saisie/Champ texte',
  component: InputComponent,
  args: {
    disabled: false,
    label: 'Nom',
    placeholder: 'Camille Martin',
    type: 'text',
    icon: 'bx-user',
    suffix: undefined,
    hint: 'Tel qu’affiché sur votre profil',
    error: '',
    width: null,
    revealable: false,
    value: '',
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'url', 'tel'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Saisie sur une ligne. Pour un nombre, utiliser `ui-number-field` (Saisie / Nombre) ; pour plusieurs lignes, `ui-textarea` (Saisie / Zone de texte).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<InputComponent>;

export const Simple: Story = {};

export const Email: Story = {
  name: 'Adresse e-mail',
  args: {
    label: 'Adresse e-mail',
    type: 'email',
    icon: 'bx-envelope',
    placeholder: 'camille@exemple.fr',
    hint: undefined,
    autocomplete: 'email',
  },
};

export const AvecErreur: Story = {
  args: { value: 'camille@', error: 'Adresse e-mail incomplète' },
};

export const MotDePasse: Story = {
  name: 'Mot de passe (révélable)',
  args: {
    label: 'Mot de passe',
    type: 'password',
    icon: 'bx-lock-alt',
    placeholder: '',
    hint: 'Six caractères au minimum',
    revealable: true,
    autocomplete: 'current-password',
  },
};

export const LargeurFixe: Story = {
  name: 'Largeur fixe (width)',
  args: {
    label: 'Code postal',
    icon: undefined,
    hint: undefined,
    width: '8rem',
    placeholder: '75001',
  },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true, value: 'Camille Martin' },
};
