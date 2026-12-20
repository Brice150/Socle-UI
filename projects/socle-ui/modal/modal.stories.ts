import type { Meta, StoryObj } from '@storybook/angular';
import { ModalComponent } from './modal.component';

const meta: Meta<ModalComponent> = {
  title: 'Volets et fenêtres/Modale',
  component: ModalComponent,
  args: {
    title: 'Supprimer la liste ?',
    subtitle: 'Les 12 articles seront perdus.',
    size: 'small',
    width: null,
    compact: false,
    open: false,
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['small', 'medium', 'large', 'full'],
    },
  },
  render: (args) => ({
    props: args,
    template: `<button class="ui-btn ui-btn-primary" type="button" (click)="open = true">Ouvrir la modale</button>
      <ui-modal [(open)]="open" [title]="title" [subtitle]="subtitle" [size]="size" [width]="width" [compact]="compact">
        <p>Cette action est définitive. Le contenu défile si la fenêtre est trop petite.</p>
        <div modalFooter style="display:flex;gap:8px;justify-content:flex-end">
          <button class="ui-btn" type="button" (click)="open = false">Annuler</button>
          <button class="ui-btn ui-btn-danger" type="button" (click)="open = false">Supprimer</button>
        </div>
      </ui-modal>`,
  }),
  parameters: { docs: { story: { height: '420px' } } },
};

export default meta;
type Story = StoryObj<ModalComponent>;

export const Petite: Story = {};
export const Large: Story = {
  args: { size: 'large', title: 'Importer des données', subtitle: undefined },
};
export const PleinEcran: Story = {
  name: 'Plein écran (full)',
  args: { size: 'full', title: 'Aperçu', subtitle: undefined },
};
export const LargeurLibre: Story = {
  name: 'Largeur libre (width)',
  args: { width: '720px', title: 'Largeur 720 px', subtitle: undefined },
};
