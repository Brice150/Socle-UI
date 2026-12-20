import type { Meta, StoryObj } from '@storybook/angular';
import { RatingComponent } from './rating.component';

const meta: Meta<RatingComponent> = {
  title: 'Saisie/Note en étoiles',
  component: RatingComponent,
  args: { label: 'Note du restaurant', readonly: false, size: 24, value: 4 },
};

export default meta;
type Story = StoryObj<RatingComponent>;

export const Simple: Story = {};
export const LectureSeule: Story = { args: { readonly: true, size: 16 } };
