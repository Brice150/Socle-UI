import type { Meta, StoryObj } from '@storybook/angular';
import { NavRailComponent } from './nav-rail.component';

const meta: Meta<NavRailComponent> = {
  title: 'Navigation/Rail de navigation',
  component: NavRailComponent,
  args: {
    items: [
      { label: 'Tableau de bord', icon: 'bx-home', link: '/' },
      {
        label: 'Organisation',
        icon: 'bx-task',
        children: [
          { label: 'Tâches', link: '/taches' },
          { label: 'Habitudes', link: '/habitudes' },
        ],
      },
      { label: 'Finances', icon: 'bx-wallet', link: '/finances', badge: 2 },
      { label: 'Paramètres', icon: 'bx-cog', link: '/parametres' },
    ],
    active: 'Organisation',
    activeChild: 'Tâches',
  },
  parameters: { layout: 'fullscreen' },
};

export default meta;
export const Simple: StoryObj<NavRailComponent> = {};
