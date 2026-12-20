import type { Meta, StoryObj } from '@storybook/angular';
import { TabComponent, TabsComponent } from './tabs.component';

const meta: Meta<TabsComponent> = {
  title: 'Navigation/Onglets',
  component: TabsComponent,
  subcomponents: { TabComponent },
  args: { label: 'Profil', selected: 0, stretch: false },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [TabComponent] },
    template: `<ui-tabs [label]="label" [stretch]="stretch" [(selected)]="selected">
      <ui-tab label="Informations" icon="bx-user"><p>Nom, e-mail et photo du profil.</p></ui-tab>
      <ui-tab label="Notifications" icon="bx-bell" [count]="3"><p>Rappels et récapitulatifs.</p></ui-tab>
      <ui-tab label="Facturation" [disabled]="true"><p>Bientôt.</p></ui-tab>
      <ui-tab label="Sécurité" icon="bx-lock"><p>Mot de passe et sessions.</p></ui-tab>
    </ui-tabs>`,
  }),
  parameters: {
    docs: {
      description: {
        component:
          'Onglets de contenu dans une page. Flèches, Début et Fin changent d’onglet ; les onglets désactivés sont sautés. Pour naviguer entre pages, voir « Barre d’onglets ».',
      },
    },
  },
};

export default meta;
type Story = StoryObj<TabsComponent>;

export const Simple: Story = {};
export const Etires: Story = {
  name: 'Étirés (stretch)',
  args: { stretch: true },
};
