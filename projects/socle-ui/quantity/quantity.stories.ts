import type { Meta, StoryObj } from '@storybook/angular';
import { QuantityComponent } from './quantity.component';

const meta: Meta<QuantityComponent> = {
  title: 'Saisie/Quantité',
  component: QuantityComponent,
  args: {
    hint: '',
    error: '',
    disabled: false,
    label: 'Parts',
    hideLabel: false,
    min: 1,
    max: 12,
    step: 1,
    unit: '',
    value: 4,
  },
};

export default meta;
type Story = StoryObj<QuantityComponent>;

export const Simple: Story = {};
export const AvecUnite: Story = {
  name: 'Avec unité',
  args: { label: 'Durée', min: 5, max: 60, step: 5, unit: 'min', value: 15 },
};
export const AvecAide: Story = {
  name: 'Avec aide',
  args: {
    label: 'Parts',
    min: 1,
    max: 99,
    value: 4,
    hint: 'Recette écrite pour 2 parts',
  },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: 12, error: 'Douze parts au plus' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
