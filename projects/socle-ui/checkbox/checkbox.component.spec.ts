import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { CheckboxComponent } from './checkbox.component';

@Component({
  imports: [CheckboxComponent, ReactiveFormsModule],
  template: `<ui-checkbox
    label="Rappels"
    hint="Par notification"
    [formControl]="control"
  />`,
})
class Host {
  control = new FormControl(false, { nonNullable: true });
}

describe('CheckboxComponent', () => {
  function mount() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture;
  }

  it('relie le libelle et l aide au champ natif', () => {
    const element = mount().nativeElement as HTMLElement;
    const box = element.querySelector('input')!;

    expect(element.querySelector('label')?.getAttribute('for')).toBe(box.id);
    expect(box.getAttribute('aria-describedby')).toBe(`${box.id}-hint`);
  });

  it('synchronise la valeur avec le formulaire', () => {
    const fixture = mount();
    const box = fixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;

    box.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.control.value).toBe(true);

    fixture.componentInstance.control.setValue(false);
    fixture.detectChanges();
    expect(box.checked).toBe(false);

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(box.disabled).toBe(true);
  });

  it('accepte un libelle projete et se desactive par entree', () => {
    @Component({
      imports: [CheckboxComponent],
      template: `<ui-checkbox [disabled]="true"
        >J'accepte les <a href="/cgu">CGU</a></ui-checkbox
      >`,
    })
    class RichHost {}

    TestBed.configureTestingModule({ imports: [RichHost] });
    const fixture = TestBed.createComponent(RichHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const box = element.querySelector('input')!;

    expect(
      element.querySelector('#' + box.getAttribute('aria-labelledby'))
        ?.textContent,
    ).toBe("J'accepte les CGU");
    expect(element.querySelector('a[href="/cgu"]')).not.toBeNull();
    expect(box.disabled).toBe(true);
  });
});
