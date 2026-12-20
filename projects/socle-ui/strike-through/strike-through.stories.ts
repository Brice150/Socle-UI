import type { Meta, StoryObj } from '@storybook/angular';
import { StrikeThroughDirective } from './strike-through.directive';

const meta: Meta<StrikeThroughDirective> = {
  title: 'Directives/Texte barré',
  component: StrikeThroughDirective,
  args: { uiStrikeThrough: true, strikeColor: 'currentColor' },
  render: (args) => ({
    props: args,
    template: `<span [uiStrikeThrough]="uiStrikeThrough" [strikeColor]="strikeColor">Acheter du pain</span>`,
  }),
};

export default meta;
export const Simple: StoryObj<StrikeThroughDirective> = {};
