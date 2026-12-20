import type { Meta, StoryObj } from '@storybook/angular';
import { PageSkeletonComponent } from './page-skeleton.component';

const meta: Meta<PageSkeletonComponent> = {
  title: 'Retours/Page squelette',
  component: PageSkeletonComponent,
  args: { layout: 'overview', cards: 4, header: true, filters: true },
  argTypes: {
    layout: {
      control: 'select',
      options: ['overview', 'analytics', 'grid', 'media', 'list', 'detail'],
    },
  },
};

export default meta;
export const Simple: StoryObj<PageSkeletonComponent> = {};
