import type { Meta, StoryObj } from '@storybook/angular';
import { DragScrollDirective } from './drag-scroll.directive';

const meta: Meta<DragScrollDirective> = {
  title: 'Directives/Défilement par glisser',
  component: DragScrollDirective,
  render: () => ({
    template: `<div uiDragScroll tabindex="0" role="region" aria-label="Cartes défilantes" style="display:flex;gap:12px;overflow-x:auto;max-width:480px;padding-bottom:8px">
      @for (n of [1,2,3,4,5,6,7,8]; track n) {
        <div class="ui-card" style="flex:0 0 140px;padding:16px">Carte {{ n }}</div>
      }
    </div>`,
  }),
};

export default meta;
export const Simple: StoryObj<DragScrollDirective> = {};
