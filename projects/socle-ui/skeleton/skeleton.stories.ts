import type { Meta, StoryObj } from '@storybook/angular';
import { SkeletonComponent } from './skeleton.component';

const meta: Meta<SkeletonComponent> = {
  title: 'Retours/Squelette',
  component: SkeletonComponent,
  args: { width: '60%', height: '14px', shape: 'line' },
  argTypes: {
    shape: {
      control: 'inline-radio',
      options: ['line', 'block', 'circle', 'pill'],
    },
  },
};

export default meta;
export const Simple: StoryObj<SkeletonComponent> = {};
