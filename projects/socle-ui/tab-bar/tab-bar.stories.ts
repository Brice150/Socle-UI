import type { Meta, StoryObj } from '@storybook/angular';
import { TabBarComponent } from './tab-bar.component';

const meta: Meta<TabBarComponent> = {
  title: 'Navigation/Barre d’onglets',
  component: TabBarComponent,
  args: {
    items: [
      { label: 'Aujourd’hui', icon: 'bx-sun', link: '/aujourdhui' },
      { label: 'Tâches', icon: 'bx-task', link: '/taches', badge: 4 },
      { label: 'Agenda', icon: 'bx-calendar', link: '/agenda' },
      { label: 'Notes', icon: 'bx-note', link: '/notes' },
    ],
    active: 'Tâches',
    label: 'Navigation de la section',
  },
};

export default meta;
export const Simple: StoryObj<TabBarComponent> = {};
