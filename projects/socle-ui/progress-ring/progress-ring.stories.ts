import type { Meta, StoryObj } from '@storybook/angular';
import { ProgressRingComponent } from './progress-ring.component';

const meta: Meta<ProgressRingComponent> = {
  title: 'Graphiques/Anneau de progression',
  component: ProgressRingComponent,
  args: {
    ratio: 0.65,
    size: 96,
    thickness: 10,
    tone: 'accent',
    label: 'Objectif du jour',
  },
  argTypes: {
    ratio: { control: { type: 'range', min: 0, max: 1, step: 0.05 } },
    tone: {
      control: 'inline-radio',
      options: ['accent', 'success', 'warning', 'danger'],
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-progress-ring [ratio]="ratio" [size]="size" [thickness]="thickness" [tone]="tone" [label]="label">
      <strong>{{ (ratio * 100).toFixed(0) }} %</strong>
    </ui-progress-ring>`,
  }),
};

export default meta;
export const Simple: StoryObj<ProgressRingComponent> = {};
