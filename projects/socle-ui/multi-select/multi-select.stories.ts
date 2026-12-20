import type { Meta, StoryObj } from '@storybook/angular';
import { MultiSelectComponent } from './multi-select.component';

const meta: Meta<MultiSelectComponent> = {
  title: 'Saisie/Liste multiple',
  component: MultiSelectComponent,
  args: {
    label: 'Jours de sport',
    options: [
      'Lundi',
      'Mardi',
      'Mercredi',
      'Jeudi',
      'Vendredi',
      'Samedi',
      'Dimanche',
    ].map((label) => ({ value: label.toLowerCase(), label })),
    placeholder: 'Aucun jour',
    searchable: true,
    maxLabels: 2,
    width: '18rem',
    value: ['lundi', 'jeudi'],
  },
};

export default meta;
type Story = StoryObj<MultiSelectComponent>;

export const Simple: Story = {};

export const Resume: Story = {
  name: 'Résumé « N sélectionnés »',
  args: { value: ['lundi', 'mardi', 'jeudi', 'samedi'] },
};
