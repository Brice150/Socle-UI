import type { Meta, StoryObj } from '@storybook/angular';
import { SliderComponent } from './slider.component';

const meta: Meta<SliderComponent> = {
  title: 'Saisie/Curseur',
  component: SliderComponent,
  args: {
    hint: '',
    error: '',
    disabled: false,
    label: 'Objectif de sommeil',
    min: 5,
    max: 10,
    step: 0.5,
    unit: 'h',
    showValue: true,
    minLabel: 'Court',
    maxLabel: 'Long',
    value: 7.5,
  },
};

export default meta;
type Story = StoryObj<SliderComponent>;
export const Simple: Story = {};

export const AvecAide: Story = {
  name: 'Avec aide',
  args: { hint: 'Recommandé : entre 7 et 9 heures' },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: 5, error: 'Visez au moins 6 heures' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
