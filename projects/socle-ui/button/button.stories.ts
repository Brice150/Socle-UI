import type { Meta, StoryObj } from '@storybook/angular';
import { ButtonComponent } from './button.component';

const meta: Meta<ButtonComponent & { text: string }> = {
  title: 'Actions/Bouton',
  component: ButtonComponent,
  args: {
    text: 'Enregistrer',
    variant: 'primary',
    size: 'md',
    icon: 'bx-save',
    iconOnly: false,
    loading: false,
    block: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['secondary', 'primary', 'danger', 'ghost', 'ghost-danger'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  render: (args) => ({
    props: args,
    template: `<button uiButton type="button" [variant]="variant" [size]="size"
      [icon]="icon" [loading]="loading" [block]="block">{{ text }}</button>`,
  }),
};

export default meta;
type Story = StoryObj<ButtonComponent & { text: string }>;

export const Principal: Story = {};

export const EnCours: Story = {
  name: 'En cours (loading)',
  args: { loading: true, text: 'Enregistrement…' },
};

export const Variantes: Story = {
  render: () => ({
    template: `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <button uiButton type="button">Secondaire</button>
      <button uiButton type="button" variant="primary" icon="bx-plus">Principal</button>
      <button uiButton type="button" variant="danger" icon="bx-trash">Supprimer</button>
      <button uiButton type="button" variant="ghost">Discret</button>
      <button uiButton type="button" variant="ghost-danger">Discret danger</button>
      <button uiButton type="button" icon="bx-edit" [iconOnly]="true" aria-label="Modifier"></button>
      <a uiButton href="#" variant="primary" size="sm">Lien bouton</a>
    </div>`,
  }),
};

export const Desactive: Story = {
  name: 'Désactivé',
  render: () => ({
    template: `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <button uiButton type="button" disabled>Secondaire</button>
      <button uiButton type="button" variant="primary" icon="bx-save" disabled>Principal</button>
      <button uiButton type="button" variant="danger" icon="bx-trash" disabled>Supprimer</button>
      <button uiButton type="button" variant="ghost" disabled>Discret</button>
    </div>`,
  }),
};
