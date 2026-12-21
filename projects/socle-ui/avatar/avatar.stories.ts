import type { Meta, StoryObj } from '@storybook/angular';
import { AvatarComponent } from './avatar.component';

const meta: Meta<AvatarComponent> = {
  title: 'Affichage/Avatar',
  component: AvatarComponent,
  args: {
    name: 'Camille Martin',
    color: '#a855f7',
    photo: '',
    size: 48,
    tooltip: true,
  },
};

export default meta;
type Story = StoryObj<AvatarComponent>;
export const Initiales: Story = {};
