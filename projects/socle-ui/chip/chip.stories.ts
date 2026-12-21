import type { Meta, StoryObj } from '@storybook/angular';
import { ChipComponent } from './chip.component';

const meta: Meta<ChipComponent> = {
  title: 'Actions/Puce',
  component: ChipComponent,
  args: {
    label: 'Sport',
    icon: 'bx-run',
    color: '#22c55e',
    count: 3,
    selectable: true,
    selected: false,
    removable: false,
    disabled: false,
  },
};

export default meta;
type Story = StoryObj<ChipComponent>;

export const Selectionnable: Story = { name: 'Sélectionnable' };
export const Supprimable: Story = {
  args: { selectable: false, removable: true, count: undefined },
};
export const Rangee: Story = {
  name: 'Rangée de puces',
  render: () => ({
    template: `<div style="display:flex;gap:8px;flex-wrap:wrap">
      <ui-chip label="Urgent" icon="bx-flag" color="#ef4444" [removable]="true" />
      <ui-chip label="Maison" icon="bx-home" [removable]="true" />
      <ui-chip label="Travail" [selectable]="true" [selected]="true" [count]="12" />
      <ui-chip label="Archivé" [disabled]="true" />
    </div>`,
  }),
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
