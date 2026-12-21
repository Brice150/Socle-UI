import type { Meta, StoryObj } from '@storybook/angular';
import { RadioGroupComponent } from './radio-group.component';

const meta: Meta<RadioGroupComponent> = {
  title: 'Saisie/Boutons radio',
  component: RadioGroupComponent,
  args: {
    hint: '',
    error: '',
    disabled: false,
    legend: 'Formule',
    options: [
      { value: 'solo', label: 'Solo', hint: '1 profil' },
      { value: 'duo', label: 'Duo', hint: '2 profils' },
      { value: 'famille', label: 'Famille', hint: 'Jusqu’à 5 profils' },
      { value: 'pro', label: 'Pro', hint: 'Bientôt', disabled: true },
    ],
    orientation: 'vertical',
    cards: false,
    value: 'duo',
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
  },
};

export default meta;
type Story = StoryObj<RadioGroupComponent>;

export const Simple: Story = {};
export const EnCartes: Story = {
  name: 'En cartes (cards)',
  args: { cards: true, orientation: 'horizontal' },
};

export const AvecAide: Story = {
  name: 'Avec aide',
  args: { hint: 'Modifiable à tout moment' },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: '', error: 'Choisissez une formule' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
