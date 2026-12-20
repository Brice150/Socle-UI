import type { Meta, StoryObj } from '@storybook/angular';
import { SwitchComponent } from './switch.component';

const meta: Meta<SwitchComponent> = {
  title: 'Saisie/Interrupteur',
  component: SwitchComponent,
  args: {
    label: 'Notifications',
    hint: 'Rappels des tâches du jour',
    checked: true,
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['inline', 'row'] },
  },
};

export default meta;
type Story = StoryObj<SwitchComponent>;

export const Simple: Story = {};
export const LigneDeReglage: Story = {
  name: 'Ligne de réglage',
  args: {
    layout: 'row',
    icon: 'bxs-bell',
    label: 'Activer sur cet appareil',
    hint: 'Soyez alerté des partages reçus, application fermée',
  },
};
export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
