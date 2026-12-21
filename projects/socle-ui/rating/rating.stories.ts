import type { Meta, StoryObj } from '@storybook/angular';
import { RatingComponent } from './rating.component';

const meta: Meta<RatingComponent> = {
  title: 'Saisie/Note en étoiles',
  component: RatingComponent,
  args: {
    label: 'Note du restaurant',
    readonly: false,
    size: 24,
    value: 4,
    hint: '',
    error: '',
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<RatingComponent>;

export const Simple: Story = {};
export const LectureSeule: Story = {
  name: 'Lecture seule',
  args: { readonly: true, size: 16 },
};

export const AvecAide: Story = {
  name: 'Avec aide',
  args: { hint: 'Touchez une étoile pour noter' },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { value: 0, error: 'Donnez une note' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
