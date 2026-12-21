import type { Meta, StoryObj } from '@storybook/angular';
import { EmptyStateComponent } from '@brice150/socle-ui/empty-state';
import { KanbanColumnComponent } from './kanban-column.component';

const meta: Meta<KanbanColumnComponent> = {
  title: 'Données/Colonne kanban',
  component: KanbanColumnComponent,
  args: {
    title: 'En cours',
    icon: 'bx-loader-circle',
    color: '#3b82f6',
    count: 2,
  },
  render: (args) => ({
    props: args,
    template: `<div style="width:300px">
      <ui-kanban-column [title]="title" [icon]="icon" [color]="color" [count]="count">
        <div class="ui-kanban-list">
          <div class="ui-card" style="padding:12px">Préparer la réunion</div>
          <div class="ui-card" style="padding:12px">Relire le contrat</div>
        </div>
      </ui-kanban-column>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<KanbanColumnComponent>;
export const Simple: Story = {};

export const Vide: Story = {
  args: { count: 0 },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [EmptyStateComponent] },
    template: `<div style="width:300px">
      <ui-kanban-column [title]="title" [icon]="icon" [color]="color" [count]="count">
        <ui-empty-state text="Aucune tâche en cours" icon="bx-task" />
      </ui-kanban-column>
    </div>`,
  }),
};
