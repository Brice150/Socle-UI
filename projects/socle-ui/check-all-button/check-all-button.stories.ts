import type { Meta, StoryObj } from '@storybook/angular';
import { CheckAllButtonComponent } from './check-all-button.component';

const meta: Meta<CheckAllButtonComponent> = {
  title: 'Saisie/Tout cocher',
  component: CheckAllButtonComponent,
  args: { allChecked: false, ghost: false },
};

export default meta;
export const Simple: StoryObj<CheckAllButtonComponent> = {};
