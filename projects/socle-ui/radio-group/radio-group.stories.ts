import type { Meta, StoryObj } from '@storybook/angular';
import { RadioGroupComponent } from './radio-group.component';

const meta: Meta<RadioGroupComponent> = {
  title: 'Saisie/Boutons radio',
  component: RadioGroupComponent,
  args: {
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
