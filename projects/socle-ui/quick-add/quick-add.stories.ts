import type { Meta, StoryObj } from '@storybook/angular';
import { QuickAddComponent } from './quick-add.component';

const meta: Meta<QuickAddComponent> = {
  title: 'Saisie/Ajout rapide',
  component: QuickAddComponent,
  args: {
    placeholder: 'Nouvelle tâche…',
    label: 'Ajouter',
    card: true,
    mobileLayout: 'stack',
    value: '',
  },
  argTypes: {
    mobileLayout: {
      control: 'inline-radio',
      options: ['stack', 'wrap', 'inline'],
    },
  },
};

export default meta;
export const Simple: StoryObj<QuickAddComponent> = {};
