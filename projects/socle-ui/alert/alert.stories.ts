import type { Meta, StoryObj } from '@storybook/angular';
import { AlertComponent } from './alert.component';

const meta: Meta<AlertComponent & { text: string }> = {
  title: 'Retours/Message',
  component: AlertComponent,
  args: {
    text: 'Votre abonnement se renouvelle le 3 janvier.',
    tone: 'info',
    title: 'À savoir',
    dismissible: true,
    live: false,
    visible: true,
  },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['info', 'success', 'warning', 'danger'],
    },
  },
  render: (args) => ({
    props: args,
    template: `<ui-alert [tone]="tone" [title]="title" [dismissible]="dismissible" [live]="live" [(visible)]="visible">{{ text }}</ui-alert>`,
  }),
};

export default meta;
type Story = StoryObj<AlertComponent & { text: string }>;

export const Info: Story = {};

export const Tons: Story = {
  render: () => ({
    template: `<div style="display:flex;flex-direction:column;gap:12px">
      <ui-alert [live]="false" title="Information">La synchronisation reprend toutes les 5 minutes.</ui-alert>
      <ui-alert [live]="false" tone="success" title="Enregistré">Vos préférences sont à jour.</ui-alert>
      <ui-alert [live]="false" tone="warning" title="Hors ligne">Les modifications seront envoyées au retour du réseau.</ui-alert>
      <ui-alert [live]="false" tone="danger" title="Échec du paiement" [dismissible]="true">
        La carte a été refusée.
        <button uiAlertActions class="ui-btn ui-btn-sm" type="button">Réessayer</button>
      </ui-alert>
    </div>`,
  }),
};
