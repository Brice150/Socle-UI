import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { disabled, form, FormField, max, min } from '@angular/forms/signals';
import { AutocompleteComponent } from '@brice150/socle-ui/autocomplete';
import { CheckboxComponent } from '@brice150/socle-ui/checkbox';
import { DateComponent } from '@brice150/socle-ui/date';
import { FileUploadComponent } from '@brice150/socle-ui/file-upload';
import { InputComponent } from '@brice150/socle-ui/input';
import { MultiSelectComponent } from '@brice150/socle-ui/multi-select';
import { NumberComponent } from '@brice150/socle-ui/number';
import { QuantityComponent } from '@brice150/socle-ui/quantity';
import { RadioGroupComponent } from '@brice150/socle-ui/radio-group';
import { RatingComponent } from '@brice150/socle-ui/rating';
import { SelectComponent } from '@brice150/socle-ui/select';
import { SliderComponent } from '@brice150/socle-ui/slider';
import { SwitchComponent } from '@brice150/socle-ui/switch';
import { TextareaComponent } from '@brice150/socle-ui/textarea';
import { TimeComponent } from '@brice150/socle-ui/time';

@Component({
  imports: [
    FormField,
    AutocompleteComponent,
    CheckboxComponent,
    DateComponent,
    FileUploadComponent,
    InputComponent,
    MultiSelectComponent,
    NumberComponent,
    QuantityComponent,
    RadioGroupComponent,
    RatingComponent,
    SelectComponent,
    SliderComponent,
    SwitchComponent,
    TextareaComponent,
    TimeComponent,
  ],
  template: `
    <ui-autocomplete label="a" [options]="[]" [formField]="form.text" />
    <ui-checkbox [formField]="form.flag">c</ui-checkbox>
    <ui-date label="d" [formField]="form.day" />
    <ui-file-upload label="f" [formField]="form.files" />
    <ui-input label="i" [formField]="form.text" />
    <ui-multi-select label="m" [options]="[]" [formField]="form.list" />
    <ui-number label="n" [formField]="form.amount" />
    <ui-quantity label="q" [formField]="form.count" />
    <ui-radio-group legend="r" [options]="[]" [formField]="form.text" />
    <ui-rating label="r" [formField]="form.stars" />
    <ui-select label="s" [options]="[]" [formField]="form.text" />
    <ui-slider label="plain" [formField]="form.plain" />
    <ui-slider label="bounded" [formField]="form.bounded" />
    <ui-switch label="s" [formField]="form.flag" />
    <ui-textarea label="t" [formField]="form.text" />
    <ui-time label="t" [formField]="form.hour" />
  `,
})
class HostComponent {
  readonly locked = signal(false);
  readonly model = signal({
    text: 'a',
    flag: false,
    day: '2026-01-15',
    files: [] as File[],
    list: [] as string[],
    amount: null as number | null,
    count: 2,
    stars: 3,
    plain: 20,
    bounded: 30,
    hour: '10:00',
  });
  readonly form = form(this.model, (path) => {
    min(path.bounded, 18);
    max(path.bounded, 80);
    disabled(path.text, () => this.locked());
  });
}

describe('Signal Forms', () => {
  async function setup() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const ranges = element.querySelectorAll<HTMLInputElement>(
      'ui-slider input[type="range"]',
    );
    return { fixture, host: fixture.componentInstance, element, ranges };
  }

  it('affiche les valeurs du modèle et les bornes', async () => {
    const { ranges, element } = await setup();

    expect(ranges[0].value).toBe('20');
    // Sans règle dans le schéma, les bornes par défaut s'appliquent.
    expect(ranges[0].min).toBe('0');
    expect(ranges[0].max).toBe('100');
    expect(ranges[1].value).toBe('30');
    expect(ranges[1].min).toBe('18');
    expect(ranges[1].max).toBe('80');
    expect(
      element.querySelector<HTMLInputElement>('ui-input input')!.value,
    ).toBe('a');
  });

  it('écrit la saisie dans le modèle et marque le champ', async () => {
    const { fixture, host, ranges } = await setup();

    ranges[0].value = '40';
    ranges[0].dispatchEvent(new Event('input'));
    ranges[0].dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(host.model().plain).toBe(40);
    expect(host.form.plain().dirty()).toBe(true);
    expect(host.form.plain().touched()).toBe(true);
  });

  it('garde les limites posées sur le champ lui-même', async () => {
    const { fixture, host } = await setup();

    host.model.update((model) => ({ ...model, amount: 5 }));
    await fixture.whenStable();

    expect(host.form.amount().valid()).toBe(true);
  });

  it('suit un changement du modèle et la désactivation', async () => {
    const { fixture, host, element } = await setup();

    host.model.update((model) => ({ ...model, text: 'b' }));
    host.locked.set(true);
    await fixture.whenStable();

    const input = element.querySelector<HTMLInputElement>('ui-input input')!;
    expect(input.value).toBe('b');
    expect(input.disabled).toBe(true);
  });
});
