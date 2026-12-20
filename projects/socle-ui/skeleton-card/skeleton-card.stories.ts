import type { Meta, StoryObj } from '@storybook/angular';
import { SkeletonCardComponent } from './skeleton-card.component';

const meta: Meta<SkeletonCardComponent> = {
  title: 'Retours/Carte squelette',
  component: SkeletonCardComponent,
  args: { variant: 'chart', rows: 5, height: 150 },
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'stat',
        'chart',
        'list',
        'tile',
        'media',
        'donut',
        'calendar',
        'text',
        'form',
      ],
    },
  },
};

export default meta;
export const Simple: StoryObj<SkeletonCardComponent> = {};
