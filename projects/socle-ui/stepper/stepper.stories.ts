import type { Meta, StoryObj } from '@storybook/angular';
import { StepperComponent } from './stepper.component';

const meta: Meta<StepperComponent> = {
  title: 'Navigation/Étapes',
  component: StepperComponent,
  args: {
    steps: [
      { label: 'Compte', hint: 'E-mail et mot de passe' },
      { label: 'Profil', hint: 'Prénom et objectifs' },
      { label: 'Formule', hint: 'Gratuite ou Premium' },
      { label: 'Confirmation' },
    ],
    current: 1,
    orientation: 'horizontal',
    navigable: true,
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    current: { control: { type: 'range', min: 0, max: 3 } },
  },
};

export default meta;
type Story = StoryObj<StepperComponent>;

export const Horizontal: Story = {};
export const Vertical: Story = {
  args: { orientation: 'vertical', current: 2 },
};
