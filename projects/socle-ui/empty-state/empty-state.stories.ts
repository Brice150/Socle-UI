import type { Meta, StoryObj } from '@storybook/angular';
import { EmptyStateComponent } from './empty-state.component';

const meta: Meta<EmptyStateComponent> = {
  title: 'Retours/État vide',
  component: EmptyStateComponent,
  args: {
    text: 'Aucune recette pour le moment.',
    icon: 'bx-bowl-hot',
    actionLabel: 'Ajouter une recette',
    aiPrompt: 'Propose-moi trois recettes de saison',
    filtered: false,
  },
};

export default meta;
type Story = StoryObj<EmptyStateComponent>;

export const Simple: Story = {};
export const Filtre: Story = {
  name: 'Aucun résultat filtré',
  args: {
    text: 'Aucune recette ne correspond aux filtres.',
    filtered: true,
    aiPrompt: undefined,
  },
};
