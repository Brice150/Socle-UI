import type { Meta, StoryObj } from '@storybook/angular';
import { SkipLinkComponent } from './skip-link.component';

const meta: Meta<SkipLinkComponent> = {
  title: 'Navigation/Lien d’évitement',
  component: SkipLinkComponent,
  args: { target: 'contenu-demo', label: 'Aller au contenu' },
  render: (args) => ({
    props: args,
    template: `<ui-skip-link [target]="target" [label]="label" />
      <p>Appuyez sur Tab : le lien apparaît en haut à gauche.</p>
      <nav><a href="#">Menu 1</a> · <a href="#">Menu 2</a></nav>
      <main id="contenu-demo"><h2>Contenu principal</h2></main>`,
  }),
};

export default meta;
export const Simple: StoryObj<SkipLinkComponent> = {};
