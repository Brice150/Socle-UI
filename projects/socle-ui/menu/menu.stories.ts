import type { Meta, StoryObj } from '@storybook/angular';
import { MenuComponent } from './menu.component';

const meta: Meta<MenuComponent> = {
  title: 'Actions/Menu',
  component: MenuComponent,
  args: {
    items: [
      { value: 'edit', label: 'Modifier', icon: 'bx-edit' },
      { value: 'duplicate', label: 'Dupliquer', icon: 'bx-copy' },
      {
        value: 'ai',
        label: 'Demander à l’assistant',
        icon: 'bx-bot',
        prompt: 'Résume cette tâche',
      },
      { value: 'delete', label: 'Supprimer', icon: 'bx-trash', danger: true },
    ],
    label: 'Actions de la tâche',
    text: '',
    placement: 'below',
    align: 'start',
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['below', 'above'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
  },
  parameters: { layout: 'centered' },
};

export default meta;
type Story = StoryObj<MenuComponent>;

export const Simple: Story = {};
export const AvecTexte: Story = {
  name: 'Bouton avec texte',
  args: { text: 'Actions', icon: 'bx-chevron-down', triggerClass: 'ui-btn' },
};
