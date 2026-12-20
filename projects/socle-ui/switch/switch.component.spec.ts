import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { SwitchComponent } from './switch.component';

@Component({
  imports: [SwitchComponent, ReactiveFormsModule],
  template: `<ui-switch
    label="Rappels"
    hint="Par notification"
    [formControl]="control"
  />`,
})
class Host {
  control = new FormControl(false, { nonNullable: true });
}

describe('SwitchComponent', () => {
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
    expect(box.getAttribute('role')).toBe('switch');
    expect(
      element.querySelector('#' + box.getAttribute('aria-labelledby'))
        ?.textContent,
    ).toBe('Rappels');
  });

  it('affiche une ligne de reglage avec icone et se desactive par entree', () => {
    @Component({
      imports: [SwitchComponent],
      template: `<ui-switch
        label="Notifications"
        hint="Sur cet appareil"
        layout="row"
        icon="bxs-bell"
        [disabled]="true"
      />`,
    })
    class RowHost {}

    TestBed.configureTestingModule({ imports: [RowHost] });
    const fixture = TestBed.createComponent(RowHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.field.is-row')).not.toBeNull();
    expect(element.querySelector('i.bxs-bell')).not.toBeNull();
    expect(element.querySelector('input')?.disabled).toBe(true);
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
});
