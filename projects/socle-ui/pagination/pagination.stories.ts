import type { Meta, StoryObj } from '@storybook/angular';
import { PageState } from '@brice150/socle-ui/utils';
import { PaginationComponent } from './pagination.component';

const rows = Array.from({ length: 23 }, (_, index) => `Opération ${index + 1}`);

const meta: Meta<PaginationComponent> = {
  title: 'Navigation/Pagination',
  component: PaginationComponent,
  render: () => {
    const state = new PageState(() => rows, 5);
    return {
      props: { state },
      template: `<ul>@for (row of state.items(); track row) {<li>{{ row }}</li>}</ul>
        <ui-pagination [state]="state" />`,
    };
  },
  parameters: {
    docs: {
      description: {
        component:
          '`PageState` découpe une liste en pages ; `ui-pagination` en affiche les commandes. À combiner avec `ui-data-table`.',
      },
    },
  },
};

export default meta;
export const Simple: StoryObj<PaginationComponent> = {};
