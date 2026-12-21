import type { Meta, StoryObj } from '@storybook/angular';
import { NumberFieldComponent } from './number-field.component';

const meta: Meta<NumberFieldComponent> = {
  title: 'Saisie/Nombre',
  component: NumberFieldComponent,
  args: {
    disabled: false,
    label: 'Montant',
    placeholder: '0',
    icon: 'bx-euro',
    suffix: '€',
    hint: 'Montant TTC',
    error: '',
    width: null,
    decimals: true,
    negative: false,
    value: null,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Saisie d’un nombre : les lettres et symboles sont refusés pendant la frappe. `decimals` autorise la virgule ou le point, `negative` le signe moins. La valeur transmise est un `number` (ou `null` si le champ est vide). Pour ajuster une quantité au clic, voir aussi Saisie / Quantité.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<NumberFieldComponent>;

export const Simple: Story = {};

export const EntierSeulement: Story = {
  name: 'Entiers seulement (sans décimales)',
  args: {
    label: 'Nombre de personnes',
    icon: 'bx-group',
    suffix: undefined,
    hint: 'Virgules et points refusés',
    decimals: false,
  },
};

export const Negatif: Story = {
  name: 'Nombres négatifs permis',
  args: {
    label: 'Écart',
    icon: 'bx-transfer-alt',
    suffix: 'kg',
    hint: undefined,
    negative: true,
    value: -1.5,
  },
};

export const AvecErreur: Story = {
  args: { value: 0, error: 'Le montant doit être positif' },
};

export const LargeurFixe: Story = {
  name: 'Largeur fixe (width)',
  args: { width: '9rem', hint: undefined, icon: undefined },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true, value: 86.4 },
};
