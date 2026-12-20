import type { Meta, StoryObj } from '@storybook/angular';
import { AccordionComponent } from './accordion.component';

const meta: Meta<AccordionComponent> = {
  title: 'Volets et fenêtres/Section repliable',
  component: AccordionComponent,
  args: {
    title: 'Tâches en retard',
    icon: 'bx-time',
    iconColor: '#ef4444',
    count: 3,
    countTone: 'danger',
    open: true,
  },
  render: (args) => ({
    props: args,
    template: `<ui-accordion [title]="title" [icon]="icon" [iconColor]="iconColor" [count]="count" [countTone]="countTone" [(open)]="open">
      <ul><li>Payer la facture d’eau</li><li>Rappeler le dentiste</li><li>Rendre les livres</li></ul>
    </ui-accordion>`,
  }),
};

export default meta;
export const Simple: StoryObj<AccordionComponent> = {};
