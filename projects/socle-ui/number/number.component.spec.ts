import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { NumberComponent } from './number.component';

@Component({
  imports: [NumberComponent, ReactiveFormsModule],
  template: '<ui-number [formControl]="control" [max]="max()" />',
})
class RangeHost {
  readonly control = new FormControl(12);
  readonly max = signal(10);
}

describe('NumberComponent', () => {
  let component: NumberComponent;
  let fixture: ComponentFixture<NumberComponent>;
  let input: HTMLInputElement;
  let onChange: ReturnType<typeof vi.fn<(value: number | null) => void>>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(NumberComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Montant');
    fixture.detectChanges();
    onChange = vi.fn();
    component.registerOnChange(onChange);
    input = fixture.nativeElement.querySelector('input');
  });

  function type(value: string, caret = value.length): void {
    input.value = value;
    input.setSelectionRange(caret, caret);
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('should use a text field with a decimal keyboard', () => {
    expect(input.type).toBe('text');
    expect(input.getAttribute('inputmode')).toBe('decimal');
  });

  it('should refuse letters', () => {
    type('abc');

    expect(input.value).toBe('');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('should keep a trailing comma while typing and send a number', () => {
    type('72,');

    expect(input.value).toBe('72,');
    expect(onChange).toHaveBeenLastCalledWith(72);

    type('72,5');

    expect(input.value).toBe('72,5');
    expect(onChange).toHaveBeenLastCalledWith(72.5);
    expect(component.value()).toBe(72.5);
  });

  it('should not move the caret while typing decimals', () => {
    type('72,');
    input.setSelectionRange(3, 3);
    type('72,5');

    expect(input.selectionStart).toBe(4);
  });

  it('should accept a dot as decimal separator', () => {
    type('72.5');

    expect(input.value).toBe('72.5');
    expect(onChange).toHaveBeenLastCalledWith(72.5);
  });

  it('should drop letters, spaces and a second separator', () => {
    type('1 2a0,5,3', 5);

    expect(input.value).toBe('120,53');
    expect(input.selectionStart).toBe(3);
    expect(onChange).toHaveBeenLastCalledWith(120.53);
  });

  it('should refuse commas and dots without decimals', () => {
    fixture.componentRef.setInput('decimals', false);
    fixture.detectChanges();

    expect(input.getAttribute('inputmode')).toBe('numeric');

    type('12,5.3');

    expect(input.value).toBe('1253');
    expect(onChange).toHaveBeenLastCalledWith(1253);
  });

  it('should refuse the minus sign unless negative is allowed', () => {
    type('-4');
    expect(input.value).toBe('4');

    fixture.componentRef.setInput('negative', true);
    fixture.detectChanges();
    type('-');

    expect(input.value).toBe('-');
    expect(onChange).toHaveBeenLastCalledWith(null);

    type('-4');
    expect(onChange).toHaveBeenLastCalledWith(-4);
  });

  it('should show a value from the form with a comma', () => {
    component.writeValue(86.4);
    fixture.detectChanges();

    expect(input.value).toBe('86,4');
  });

  it('should read a numeric string from the form', () => {
    component.writeValue('86.4');
    fixture.detectChanges();

    expect(component.value()).toBe(86.4);
    expect(input.value).toBe('86,4');
  });

  it('should clear on null', () => {
    component.writeValue(12);
    fixture.detectChanges();
    component.writeValue(null);
    fixture.detectChanges();

    expect(input.value).toBe('');
  });

  it('should report range errors and revalidate when a limit changes', async () => {
    const host = TestBed.createComponent(RangeHost);
    host.detectChanges();
    const control = host.componentInstance.control;

    expect(control.errors).toEqual({ max: { max: 10, actual: 12 } });

    host.componentInstance.max.set(20);
    host.detectChanges();
    await host.whenStable();

    expect(control.valid).toBe(true);
  });
});
