import type { Meta, StoryObj } from '@storybook/angular';
import { TextareaComponent } from './textarea.component';

const meta: Meta<TextareaComponent> = {
  title: 'Saisie/Zone de texte',
  component: TextareaComponent,
  args: {
    disabled: false,
    label: 'Note',
    placeholder: 'Écrire une note…',
    hint: undefined,
    error: '',
    width: null,
    autoGrow: false,
    submitOnEnter: false,
    value: '',
  },
};

export default meta;
type Story = StoryObj<TextareaComponent>;

export const Simple: Story = {};

export const Extensible: Story = {
  name: 'Grandit avec le texte (autoGrow)',
  args: { autoGrow: true, icon: 'bx-note' },
};

export const EntreeValide: Story = {
  name: 'Entrée valide la saisie (submitOnEnter)',
  args: {
    label: 'Message',
    placeholder: 'Écrire un message…',
    autoGrow: true,
    submitOnEnter: true,
    hint: 'Entrée pour envoyer, Maj + Entrée pour aller à la ligne',
  },
};

export const AvecErreur: Story = {
  args: { error: 'La note est vide' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true, value: 'Penser à rappeler la banque.' },
};
