import type { Meta, StoryObj } from '@storybook/angular';
import { SidePanelComponent } from './side-panel.component';

const meta: Meta<SidePanelComponent> = {
  title: 'Volets et fenêtres/Volet latéral',
  component: SidePanelComponent,
  args: {
    title: 'Modifier la tâche',
    subtitle: 'Appeler le garage',
    eyebrow: 'Tâche',
    size: 'medium',
    width: null,
    side: 'right',
    open: false,
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['small', 'medium', 'large', 'full'],
    },
    side: { control: 'inline-radio', options: ['right', 'left'] },
  },
  render: (args) => ({
    props: args,
    template: `<button class="ui-btn ui-btn-primary" type="button" (click)="open = true">Ouvrir le volet</button>
      <ui-side-panel [(open)]="open" [title]="title" [subtitle]="subtitle" [eyebrow]="eyebrow" [size]="size" [width]="width" [side]="side">
        <p>Formulaire de modification…</p>
        <div panelFooter style="display:flex;gap:8px;justify-content:flex-end">
          <button class="ui-btn" type="button" (click)="open = false">Annuler</button>
          <button class="ui-btn ui-btn-primary" type="button" (click)="open = false">Enregistrer</button>
        </div>
      </ui-side-panel>`,
  }),
  parameters: { docs: { story: { height: '480px' } } },
};

export default meta;
type Story = StoryObj<SidePanelComponent>;

export const Moyen: Story = {};
export const Large: Story = { args: { size: 'large' } };
export const AGauche: Story = {
  name: 'À gauche',
  args: { side: 'left', size: 'small' },
};
