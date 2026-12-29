import type { Meta, StoryObj } from '@storybook/angular';
import { SettingsLayoutComponent } from './settings-layout.component';

const meta: Meta<SettingsLayoutComponent> = {
  title: 'Navigation/Page de réglages',
  component: SettingsLayoutComponent,
  args: {
    sections: [
      {
        key: 'theme',
        title: 'Apparence',
        icon: 'bxs-palette',
        group: 'Affichage',
      },
      {
        key: 'friends',
        title: 'Amis',
        icon: 'bxs-group',
        group: 'Profil et amis',
        count: 3,
        alert: 1,
      },
      {
        key: 'backup',
        title: 'Sauvegarde des données',
        icon: 'bxs-save',
        group: 'Compte et données',
      },
    ],
  },
  parameters: { layout: 'padded' },
};

export default meta;
export const Simple: StoryObj<SettingsLayoutComponent> = {};
