import type { Meta, StoryObj } from '@storybook/angular';
import { BreadcrumbComponent } from './breadcrumb.component';

const meta: Meta<BreadcrumbComponent> = {
  title: 'Navigation/Fil d’Ariane',
  component: BreadcrumbComponent,
  args: {
    items: [
      { label: 'Accueil', url: '/' },
      { label: 'Alimentation', url: '/alimentation' },
      { label: 'Recettes', url: '/alimentation/recettes' },
      {
        label: 'Gratin dauphinois de grand-mère aux pommes de terre nouvelles',
        url: '/alimentation/recettes/12',
      },
    ],
    label: 'Fil d’Ariane',
    maxLength: 40,
    currentMaxLength: 30,
  },
};

export default meta;
export const Simple: StoryObj<BreadcrumbComponent> = {};
