import type { Meta, StoryObj } from '@storybook/angular';
import { CopyButtonComponent } from './copy-button.component';

const meta: Meta<CopyButtonComponent> = {
  title: 'Actions/Copier',
  component: CopyButtonComponent,
  args: {
    value: 'https://exemple.fr/invitation/ABC123',
    label: 'Copier le lien',
    iconOnly: false,
    copiedLabel: 'Copié',
  },
};

export default meta;
type Story = StoryObj<CopyButtonComponent>;

export const Simple: Story = {};
export const IconeSeule: Story = {
  name: 'Icône seule',
  args: { iconOnly: true },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
