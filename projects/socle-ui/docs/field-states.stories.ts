import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { AutocompleteComponent } from '@brice150/socle-ui/autocomplete';
import { CheckboxComponent } from '@brice150/socle-ui/checkbox';
import { DateFieldComponent } from '@brice150/socle-ui/date-field';
import { FileUploadComponent } from '@brice150/socle-ui/file-upload';
import { InputComponent } from '@brice150/socle-ui/input';
import { NumberFieldComponent } from '@brice150/socle-ui/number-field';
import { TextareaComponent } from '@brice150/socle-ui/textarea';
import { MultiSelectComponent } from '@brice150/socle-ui/multi-select';
import { NumberStepperComponent } from '@brice150/socle-ui/number-stepper';
import { RadioGroupComponent } from '@brice150/socle-ui/radio-group';
import { RatingComponent } from '@brice150/socle-ui/rating';
import { SelectComponent } from '@brice150/socle-ui/select';
import { SliderComponent } from '@brice150/socle-ui/slider';
import { SwitchComponent } from '@brice150/socle-ui/switch';
import { TimeFieldComponent } from '@brice150/socle-ui/time-field';

const options = [
  { value: 'logement', label: 'Logement' },
  { value: 'courses', label: 'Courses' },
  { value: 'loisirs', label: 'Loisirs' },
];

/** Un état : les entrées communes posées sur chaque champ. */
interface FieldState {
  title: string;
  hint: string;
  error: string;
  disabled: boolean;
}

const states: FieldState[] = [
  { title: 'Normal', hint: '', error: '', disabled: false },
  { title: 'Avec aide', hint: 'Texte d’aide', error: '', disabled: false },
  {
    title: 'Avec erreur',
    hint: 'Texte d’aide',
    error: 'Message d’erreur',
    disabled: false,
  },
  { title: 'Désactivé', hint: 'Texte d’aide', error: '', disabled: true },
];

/**
 * Chaque champ est rendu dans les quatre états, avec les mêmes entrées
 * (`hint`, `error`, `disabled`) : ce qui doit se ressembler se compare d'un
 * coup d'œil, en clair comme en sombre.
 */
const fields: { name: string; template: string }[] = [
  {
    name: 'ui-input',
    template: `<ui-input label="Nom" placeholder="Camille Martin" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-textarea',
    template: `<ui-textarea label="Note" placeholder="Écrire une note…" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-number-field',
    template: `<ui-number-field label="Montant" placeholder="0" suffix="€" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-select',
    template: `<ui-select label="Catégorie" [options]="options" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-multi-select',
    template: `<ui-multi-select label="Catégories" [options]="options" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-autocomplete',
    template: `<ui-autocomplete label="Ingrédient" [options]="options" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-date-field',
    template: `<ui-date-field label="Échéance" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-time-field',
    template: `<ui-time-field label="Rappel" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-number-stepper',
    template: `<ui-number-stepper label="Parts" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-slider',
    template: `<ui-slider label="Volume" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-rating',
    template: `<ui-rating label="Note" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-checkbox',
    template: `<ui-checkbox label="Accepter" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-switch',
    template: `<ui-switch label="Notifications" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-radio-group',
    template: `<ui-radio-group legend="Formule" [options]="options" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
  {
    name: 'ui-file-upload',
    template: `<ui-file-upload label="Justificatifs" [hint]="s.hint" [error]="s.error" [disabled]="s.disabled" />`,
  },
];

const meta: Meta = {
  title: 'Saisie/États des champs',
  decorators: [
    moduleMetadata({
      imports: [
        AutocompleteComponent,
        CheckboxComponent,
        DateFieldComponent,
        FileUploadComponent,
        InputComponent,
        MultiSelectComponent,
        NumberFieldComponent,
        NumberStepperComponent,
        RadioGroupComponent,
        RatingComponent,
        SelectComponent,
        SliderComponent,
        SwitchComponent,
        TextareaComponent,
        TimeFieldComponent,
      ],
    }),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `Tous les champs partagent la même API d'état, héritée de \`UiFormField\` (\`@brice150/socle-ui/form-field\`) :

- \`label\` (et \`hideLabel\` pour ne le garder que pour les lecteurs d'écran) ;
- \`hint\` : aide sous le champ ;
- \`error\` : message d'erreur ; il remplace l'aide (sauf case à cocher, interrupteur et envoi de fichiers, où l'aide décrit l'option), colore le champ et pose \`aria-invalid\` ;
- \`disabled\` : désactive le champ ; un formulaire réactif peut aussi le faire (\`control.disable()\`).

L'aide et l'erreur sont toujours reliées au contrôle par \`aria-describedby\`.`,
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Tous: Story = {
  name: 'Tous les champs, tous les états',
  render: () => ({
    props: { states, options },
    template: `<div class="sb-states">
      <span></span>
      @for (s of states; track s.title) {
        <strong class="sb-states-head">{{ s.title }}</strong>
      }
      ${fields
        .map(
          (field) => `<code class="sb-states-name">${field.name}</code>
      @for (s of states; track s.title) {
        <div class="sb-states-cell">${field.template}</div>
      }`,
        )
        .join('\n      ')}
    </div>`,
  }),
};
