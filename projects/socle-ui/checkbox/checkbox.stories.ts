import type { Meta, StoryObj } from '@storybook/angular';
import { CheckboxComponent } from './checkbox.component';

const meta: Meta<CheckboxComponent> = {
  title: 'Saisie/Case à cocher',
  component: CheckboxComponent,
  args: {
    disabled: false,
    label: 'Recevoir le récapitulatif hebdomadaire',
    hint: 'Chaque lundi matin',
    error: '',
    indeterminate: false,
    checked: true,
  },
};

export default meta;
type Story = StoryObj<CheckboxComponent>;

export const Simple: Story = {};
export const Partielle: Story = {
  name: 'En partie (indeterminate)',
  args: {
    label: 'Tout sélectionner',
    hint: undefined,
    indeterminate: true,
    checked: false,
  },
};
export const AvecErreur: Story = {
  args: {
    label: 'J’accepte les conditions',
    hint: undefined,
    checked: false,
    error: 'Cochez cette case pour continuer',
  },
};
export const LibelleRiche: Story = {
  name: 'Libellé avec lien',
  args: { label: '', hint: undefined, checked: false },
  render: (args) => ({
    props: args,
    template: `<ui-checkbox [checked]="checked"
      >J’ai lu et j’accepte les <a class="ui-link" href="#cgu">CGU</a></ui-checkbox
    >`,
  }),
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
