import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { SliderComponent } from './slider.component';

describe('SliderComponent', () => {
  function mount() {
    TestBed.configureTestingModule({ imports: [SliderComponent] });
    const fixture = TestBed.createComponent(SliderComponent);
    fixture.componentRef.setInput('label', 'Température');
    fixture.componentRef.setInput('min', 10);
    fixture.componentRef.setInput('max', 30);
    fixture.componentRef.setInput('unit', '°C');
    fixture.componentInstance.writeValue(20);
    fixture.detectChanges();
    return fixture;
  }

  it('annonce la valeur avec son unite et remplit la piste', () => {
    const fixture = mount();
    const range = fixture.nativeElement.querySelector('input');

    expect(range.getAttribute('aria-valuetext')).toBe('20 °C');
    expect(fixture.nativeElement.querySelector('output').textContent).toContain(
      '20 °C',
    );
    expect(fixture.componentInstance.fill()).toBe(50);
    expect(
      fixture.nativeElement.querySelector('label').getAttribute('for'),
    ).toBe(range.id);
  });

  it('transmet la valeur saisie', () => {
    const fixture = mount();
    const onChange = vi.fn();
    fixture.componentInstance.registerOnChange(onChange);
    const range = fixture.nativeElement.querySelector('input');

    range.value = '25';
    range.dispatchEvent(new Event('input'));

    expect(onChange).toHaveBeenCalledWith(25);
    expect(fixture.componentInstance.value()).toBe(25);
  });
});
