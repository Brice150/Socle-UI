import type { Meta, StoryObj } from '@storybook/angular';
import { UserAvatarComponent } from './user-avatar.component';

const meta: Meta<UserAvatarComponent> = {
  title: 'Affichage/Avatar',
  component: UserAvatarComponent,
  args: {
    name: 'Camille Martin',
    color: '#a855f7',
    photo: '',
    size: 48,
    tooltip: true,
  },
};

export default meta;
type Story = StoryObj<UserAvatarComponent>;
export const Initiales: Story = {};

export const PhotoIndisponible: Story = {
  name: 'Photo indisponible (repli sur l’initiale)',
  args: { photo: 'assets/introuvable.jpg' },
};
