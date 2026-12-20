import type { Meta, StoryObj } from '@storybook/angular';
import { PageHeaderComponent } from './page-header.component';

const meta: Meta<PageHeaderComponent> = {
  title: 'Navigation/En-tête de page',
  component: PageHeaderComponent,
  args: { title: 'Finances', subtitle: 'Budget, dépenses et patrimoine' },
  render: (args) => ({
    props: args,
    template: `<ui-page-header [title]="title" [subtitle]="subtitle">
      <button class="ui-btn ui-btn-primary" type="button"><i class="bx bx-plus" aria-hidden="true"></i>Ajouter</button>
    </ui-page-header>`,
  }),
};

export default meta;
export const Simple: StoryObj<PageHeaderComponent> = {};
