import type { Meta, StoryObj } from '@storybook/angular';
import { ImageUploadComponent } from './image-upload.component';

const meta: Meta<ImageUploadComponent> = {
  title: 'Saisie/Image unique',
  component: ImageUploadComponent,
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
export const Simple: StoryObj<ImageUploadComponent> = {};
