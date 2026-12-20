import type { Meta, StoryObj } from '@storybook/angular';
import { FloatingWindowComponent } from './floating-window.component';

const meta: Meta<FloatingWindowComponent> = {
  title: 'Volets et fenêtres/Fenêtre flottante',
  component: FloatingWindowComponent,
  args: {
    title: 'Assistant',
    eyebrow: 'Conversation',
    icon: 'bx-bot',
    width: 360,
    height: 420,
    anchor: 'bottom',
    open: true,
  },
  render: (args) => ({
    props: args,
    template: `<button class="ui-btn" type="button" (click)="open = true">Ouvrir</button>
      <ui-floating-window [(open)]="open" [title]="title" [eyebrow]="eyebrow" [icon]="icon" [width]="width" [height]="height" [anchor]="anchor">
        <p style="padding:16px">Fenêtre déplaçable, agrandissable.</p>
      </ui-floating-window>`,
  }),
  parameters: { docs: { story: { height: '500px' } } },
};

export default meta;
export const Simple: StoryObj<FloatingWindowComponent> = {};
