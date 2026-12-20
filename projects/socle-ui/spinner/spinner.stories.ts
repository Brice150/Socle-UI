import type { Meta, StoryObj } from '@storybook/angular';
import { SpinnerComponent } from './spinner.component';

const meta: Meta<SpinnerComponent> = {
  title: 'Retours/Chargement',
  component: SpinnerComponent,
  args: { label: 'Chargement des recettes', size: 'md', showLabel: true },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
};

export default meta;
export const Simple: StoryObj<SpinnerComponent> = {};
