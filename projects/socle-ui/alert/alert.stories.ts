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

export const Info: Story = {
  args: {
    tone: 'info',
    title: 'À savoir',
    text: 'Votre abonnement se renouvelle le 3 janvier.',
  },
};

export const Succes: Story = {
  name: 'Succès',
  args: {
    tone: 'success',
    title: 'Enregistré',
    text: 'Vos préférences sont à jour.',
  },
};

export const Alerte: Story = {
  args: {
    tone: 'warning',
    title: 'Hors ligne',
    text: 'Les modifications seront envoyées au retour du réseau.',
  },
};

export const Erreur: Story = {
  args: {
    tone: 'danger',
    title: 'Échec du paiement',
    text: 'La carte a été refusée.',
  },
  render: (args) => ({
    props: args,
    template: `<ui-alert [tone]="tone" [title]="title" [dismissible]="dismissible" [live]="live" [(visible)]="visible">
      {{ text }}
      <button uiAlertActions class="ui-btn ui-btn-sm" type="button">Réessayer</button>
    </ui-alert>`,
  }),
};
