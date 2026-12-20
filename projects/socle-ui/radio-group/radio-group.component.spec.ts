import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { RadioGroupComponent, RadioOption } from './radio-group.component';

@Component({
  imports: [RadioGroupComponent, ReactiveFormsModule],
  template: `<ui-radio-group
    legend="Livraison"
    [options]="options"
    [formControl]="control"
    error="Choisissez un mode"
  />`,
})
class Host {
  options: RadioOption[] = [
    { value: 'home', label: 'À domicile', hint: '48 h' },
    { value: 'shop', label: 'En magasin' },
    { value: 'drone', label: 'Par drone', disabled: true },
  ];
  control = new FormControl('shop', { nonNullable: true });
}

describe('RadioGroupComponent', () => {
  function mount() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture;
  }

  it('regroupe les radios sous une legende avec un nom commun', () => {
    const element = mount().nativeElement as HTMLElement;
    const radios = element.querySelectorAll<HTMLInputElement>(
      'input[type="radio"]',
    );

    expect(element.querySelector('legend')?.textContent).toBe('Livraison');
    expect(new Set([...radios].map((radio) => radio.name)).size).toBe(1);
    expect(radios[1].checked).toBe(true);
    expect(radios[2].disabled).toBe(true);
    expect(radios[0].getAttribute('aria-describedby')).toContain('hint-0');
    expect(
      element.querySelector('fieldset')?.getAttribute('aria-describedby'),
    ).toContain('error');
  });

  it('transmet le choix au formulaire et suit ses changements', () => {
    const fixture = mount();
    const radios = fixture.nativeElement.querySelectorAll(
      'input[type="radio"]',
    ) as NodeListOf<HTMLInputElement>;

    radios[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.control.value).toBe('home');

    fixture.componentInstance.control.setValue('shop');
    fixture.detectChanges();
    expect(radios[1].checked).toBe(true);

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
  });
});
