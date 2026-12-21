import type { Meta, StoryObj } from '@storybook/angular';
import { FileUploadComponent } from './file-upload.component';

const meta: Meta<FileUploadComponent> = {
  title: 'Saisie/Envoi de fichiers',
  component: FileUploadComponent,
  args: {
    error: '',
    disabled: false,
    label: 'Ajouter des justificatifs',
    hint: 'Images ou PDF',
    accept: 'image/*,.pdf',
    multiple: true,
    maxSize: 5 * 1024 * 1024,
    maxFiles: 5,
    previews: true,
    layout: 'list',
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['list', 'grid'] },
  },
  parameters: {
    docs: {
      description: {
        story:
          'Glissez des fichiers sur la zone ou cliquez pour parcourir. Les refus (format, taille, nombre) sont affichés et annoncés.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<FileUploadComponent>;

export const Fichiers: Story = {};

export const GalerieImages: Story = {
  name: 'Galerie d’images (grid)',
  args: {
    label: 'Ajouter des photos',
    hint: 'JPG, PNG ou WebP',
    accept: 'image/*',
    layout: 'grid',
    maxFiles: 8,
  },
};

export const UnSeulFichier: Story = {
  name: 'Un seul fichier',
  args: {
    label: 'Importer une sauvegarde',
    hint: 'Fichier .json',
    accept: '.json',
    multiple: false,
    maxSize: null,
  },
};

export const AvecErreur: Story = {
  name: 'Avec erreur',
  args: { error: 'Ajoutez au moins un justificatif' },
};

export const Desactive: Story = {
  name: 'Désactivé',
  args: { disabled: true },
};
