import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { NumberStepperComponent } from './number-stepper.component';

describe('NumberStepperComponent', () => {
  function mount(value = 1) {
    TestBed.configureTestingModule({ imports: [NumberStepperComponent] });
    const fixture = TestBed.createComponent(NumberStepperComponent);
    fixture.componentRef.setInput('label', 'Portions');
    fixture.componentRef.setInput('min', 1);
    fixture.componentRef.setInput('max', 3);
    fixture.componentInstance.writeValue(value);
    fixture.detectChanges();
    return fixture;
  }

  it('augmente et diminue dans la plage, boutons nommes', () => {
    const fixture = mount();
    const onChange = vi.fn();
    fixture.componentInstance.registerOnChange(onChange);
    const [minus, plus] = fixture.nativeElement.querySelectorAll('button');

    expect(minus.getAttribute('aria-label')).toBe('Diminuer Portions');
    expect(minus.disabled).toBe(true);
    plus.click();
    plus.click();
    plus.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBe(3);
    expect(onChange).toHaveBeenLastCalledWith(3);
    expect(plus.disabled).toBe(true);
  });

  it('accepte la saisie et la ramene dans la plage en sortant', () => {
    const fixture = mount(2);
    const field = fixture.nativeElement.querySelector('input');

    field.value = '9';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));

    expect(fixture.componentInstance.value()).toBe(3);
    expect(field.value).toBe('3');
  });

  it('repond aux fleches du clavier', () => {
    const fixture = mount(2);
    const field = fixture.nativeElement.querySelector('input');

    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    expect(fixture.componentInstance.value()).toBe(1);
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    expect(fixture.componentInstance.value()).toBe(2);
  });
});
