import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { configureTestBed } from '../testing/test-setup';
import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;
  let fixture: ComponentFixture<InputComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(InputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Nom');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should push typed values to the form', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');
    input.value = 'Camille';
    input.dispatchEvent(new Event('input'));

    expect(component.value()).toBe('Camille');
    expect(onChange).toHaveBeenCalledWith('Camille');
  });

  it('should take the value written by the form', () => {
    component.writeValue('Martin');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input').value).toBe('Martin');
  });

  it('should show the error instead of the hint', () => {
    fixture.componentRef.setInput('hint', 'Tel qu’affiché sur votre profil');
    fixture.componentRef.setInput('error', 'Le nom est obligatoire');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.ui-hint')).toBeFalsy();
    expect(
      fixture.nativeElement.querySelector('.ui-error').textContent,
    ).toContain('obligatoire');
    expect(
      fixture.nativeElement.querySelector('.ui-control').classList,
    ).toContain('is-invalid');
  });

  it('should cap typing and report length errors to the form', () => {
    fixture.componentRef.setInput('minLength', 2);
    fixture.componentRef.setInput('maxLength', 5);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input').maxLength).toBe(5);
    expect(component.validate(new FormControl('a'))).toEqual({
      minlength: { requiredLength: 2, actualLength: 1 },
    });
    expect(component.validate(new FormControl('abcdef'))).toEqual({
      maxlength: { requiredLength: 5, actualLength: 6 },
    });
    expect(component.validate(new FormControl(''))).toBeNull();
  });

  it('should show the limit message once the field is left', () => {
    fixture.componentRef.setInput('minLength', 2);
    component.writeValue('a');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.ui-error')).toBeFalsy();

    component.handleBlur();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ui-error').textContent,
    ).toContain('2 caractères minimum');
  });

  it('should check e-mail, web address and pattern formats', () => {
    fixture.componentRef.setInput('type', 'email');
    expect(component.validate(new FormControl('camille@'))).toEqual({
      email: true,
    });

    fixture.componentRef.setInput('type', 'url');
    expect(component.validate(new FormControl('pas une adresse'))).toEqual({
      url: true,
    });
    expect(component.validate(new FormControl('exemple.fr/page'))).toBeNull();
    expect(
      component.validate(new FormControl('webcal://exemple.fr/a.ics')),
    ).toBeNull();

    fixture.componentRef.setInput('type', 'text');
    fixture.componentRef.setInput('pattern', '\\d{4}');
    fixture.componentRef.setInput('patternMessage', 'Quatre chiffres');
    component.writeValue('12a');
    component.handleBlur();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ui-error').textContent,
    ).toContain('Quatre chiffres');
  });

  it('should disable itself from the form', () => {
    component.setDisabledState(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input').disabled).toBe(true);
  });

  it('should reveal a password on demand', () => {
    fixture.componentRef.setInput('type', 'password');
    fixture.componentRef.setInput('revealable', true);
    fixture.detectChanges();
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');

    expect(input.type).toBe('password');

    fixture.nativeElement.querySelector('.reveal').click();
    fixture.detectChanges();

    expect(input.type).toBe('text');
  });
});
