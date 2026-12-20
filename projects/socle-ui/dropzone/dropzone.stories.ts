import type { Meta, StoryObj } from '@storybook/angular';
import { DropzoneComponent } from './dropzone.component';

const meta: Meta<DropzoneComponent> = {
  title: 'Saisie/Image unique',
  component: DropzoneComponent,
  args: {
    label: 'Glissez une image ou cliquez pour choisir',
    hint: 'JPG ou PNG, 5 Mo maximum',
    accept: 'image/*',
    preview: '',
  },
  parameters: {
    docs: {
      description: {
        component:
          'Une seule image dont l’application gère l’aperçu (`preview`). Pour plusieurs fichiers, voir « Envoi de fichiers ».',
      },
    },
  },
};

export default meta;
export const Simple: StoryObj<DropzoneComponent> = {};
