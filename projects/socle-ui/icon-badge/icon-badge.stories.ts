import type { Meta, StoryObj } from '@storybook/angular';
import { IconBadgeComponent } from './icon-badge.component';

const meta: Meta<IconBadgeComponent> = {
  title: 'Affichage/Pastille d’icône',
  component: IconBadgeComponent,
  args: { icon: 'bx-dumbbell', color: '#22c55e', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
};

export default meta;
export const Simple: StoryObj<IconBadgeComponent> = {};
