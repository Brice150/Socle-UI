import type { Meta, StoryObj } from '@storybook/angular';
import { TooltipDirective } from './tooltip.directive';

const meta: Meta<TooltipDirective> = {
  title: 'Directives/Info-bulle',
  component: TooltipDirective,
  args: { uiTooltip: 'Déplacer dans les archives', tooltipPlacement: 'top' },
  argTypes: {
    tooltipPlacement: { control: 'inline-radio', options: ['top', 'bottom'] },
  },
  render: (args) => ({
    props: args,
    template: `<div style="padding:48px 0">
      <button class="ui-btn ui-btn-icon" type="button" aria-label="Archiver"
        [uiTooltip]="uiTooltip" [tooltipPlacement]="tooltipPlacement">
        <i class="bx bx-archive-in" aria-hidden="true"></i>
      </button>
      <span class="ui-meta" style="margin-left:12px">Survolez ou atteignez le bouton au clavier ; Échap ferme.</span>
    </div>`,
  }),
};

export default meta;
export const Simple: StoryObj<TooltipDirective> = {};
