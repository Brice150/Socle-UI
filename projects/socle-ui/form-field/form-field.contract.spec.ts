import { describe, expect, it } from 'vitest';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AutocompleteComponent } from '@brice150/socle-ui/autocomplete';
import { CheckboxComponent } from '@brice150/socle-ui/checkbox';
import { DateFieldComponent } from '@brice150/socle-ui/date-field';
import { FileUploadComponent } from '@brice150/socle-ui/file-upload';
import { InputComponent } from '@brice150/socle-ui/input';
import { MultiSelectComponent } from '@brice150/socle-ui/multi-select';
import { NumberFieldComponent } from '@brice150/socle-ui/number-field';
import { NumberStepperComponent } from '@brice150/socle-ui/number-stepper';
import { RatingComponent } from '@brice150/socle-ui/rating';
import { RadioGroupComponent } from '@brice150/socle-ui/radio-group';
import { SelectComponent } from '@brice150/socle-ui/select';
import { SliderComponent } from '@brice150/socle-ui/slider';
import { SwitchComponent } from '@brice150/socle-ui/switch';
import { TextareaComponent } from '@brice150/socle-ui/textarea';
import { TimeFieldComponent } from '@brice150/socle-ui/time-field';
import { configureTestBed } from '../testing/test-setup';
import { UiFormField } from './form-field.base';

/**
 * Contrat commun des champs : chaque champ relie son aide et son erreur au
 * contrôle, se marque invalide et se désactive de la même façon.
 */
interface FieldCase {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: Type<UiFormField<any>>;
  inputs: Record<string, unknown>;
  /** Élément qui porte `aria-describedby` et `aria-invalid`. */
  control: string;
  /** Marque d'invalidité, si ce n'est pas `aria-invalid` (un bouton ne
   * le porte pas). */
  invalid?: string;
}

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Bêta' },
];

const cases: Record<string, FieldCase> = {
  'ui-input': { component: InputComponent, inputs: {}, control: 'input' },
  'ui-textarea': {
    component: TextareaComponent,
    inputs: {},
    control: 'textarea',
  },
  'ui-number-field': {
    component: NumberFieldComponent,
    inputs: {},
    control: 'input',
  },
  'ui-select': {
    component: SelectComponent,
    inputs: { options },
    control: '[role="combobox"]',
  },
  'ui-multi-select': {
    component: MultiSelectComponent,
    inputs: { options },
    control: '[role="combobox"]',
  },
  'ui-autocomplete': {
    component: AutocompleteComponent,
    inputs: { options },
    control: 'input',
  },
  'ui-date-field': {
    component: DateFieldComponent,
    inputs: {},
    control: '[role="combobox"]',
  },
  'ui-time-field': {
    component: TimeFieldComponent,
    inputs: {},
    control: '[role="combobox"]',
  },
  'ui-number-stepper': {
    component: NumberStepperComponent,
    inputs: {},
    control: 'input',
  },
  'ui-slider': { component: SliderComponent, inputs: {}, control: 'input' },
  'ui-checkbox': {
    component: CheckboxComponent,
    inputs: {},
    control: 'input',
  },
  'ui-switch': { component: SwitchComponent, inputs: {}, control: 'input' },
  'ui-radio-group': {
    component: RadioGroupComponent,
    inputs: { legend: 'Choix', options },
    control: 'fieldset',
  },
  'ui-rating': {
    component: RatingComponent,
    inputs: {},
    control: '.rating',
  },
  'ui-file-upload': {
    component: FileUploadComponent,
    inputs: {},
    control: 'button.zone',
    invalid: '.has-error',
  },
};

describe.each(Object.entries(cases))('%s (contrat des champs)', (_, field) => {
  async function render(inputs: Record<string, unknown> = {}) {
    await configureTestBed();
    const fixture = TestBed.createComponent(field.component);
    const all: Record<string, unknown> = {
      label: 'Libellé',
      ...field.inputs,
      ...inputs,
    };
    if (field.component === RadioGroupComponent) delete all['label'];
    for (const [key, value] of Object.entries(all)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const control = element.querySelector<HTMLElement>(field.control)!;
    const described = () =>
      (control.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .filter(Boolean)
        .map((id) => element.querySelector(`[id="${id}"]`)?.textContent ?? '')
        .join(' ');
    return { fixture, element, control, described };
  }

  it('should link its hint to the control', async () => {
    const { described } = await render({ hint: 'Une aide' });
    expect(described()).toContain('Une aide');
  });

  it('should link its error to the control', async () => {
    const { described, element } = await render({
      hint: 'Une aide',
      error: 'Une erreur',
    });
    expect(described()).toContain('Une erreur');
    expect(element.querySelector('.ui-error')?.textContent).toContain(
      'Une erreur',
    );
  });

  it('should flag the control as invalid on error', async () => {
    const { element } = await render({ error: 'Une erreur' });
    expect(
      element.querySelector(field.invalid ?? '[aria-invalid="true"]'),
    ).not.toBeNull();
  });

  it('should be disabled by its input and by the form', async () => {
    const { fixture, control } = await render({ disabled: true });
    const isDisabled = () =>
      (control as HTMLInputElement).disabled ||
      control.getAttribute('aria-disabled') === 'true';
    expect(isDisabled()).toBe(true);

    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    expect(isDisabled()).toBe(false);

    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();
    expect(isDisabled()).toBe(true);
  });
});
