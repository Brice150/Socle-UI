import type { Meta, StoryObj } from '@storybook/angular';
import { CountUpDirective } from './count-up.directive';

const meta: Meta<CountUpDirective> = {
  title: 'Directives/Nombre animé',
  component: CountUpDirective,
  args: { uiCountUp: '12 480 €' },
  render: (args) => ({
    props: args,
    template: `<strong style="font-size:32px" [uiCountUp]="uiCountUp"></strong>`,
  }),
};

export default meta;
export const Simple: StoryObj<CountUpDirective> = {};
