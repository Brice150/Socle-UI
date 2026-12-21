import { beforeEach, describe, expect, it } from 'vitest';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { UiFormField } from './form-field.base';

@Component({ selector: 'ui-test-field', template: '' })
class TestFieldComponent extends UiFormField<string> {
  value = '';
  writeValue(value: string | null): void {
    this.value = value ?? '';
  }
}

describe('UiFormField', () => {
  beforeEach(async () => {
    await configureTestBed();
  });

  function create(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(TestFieldComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    return fixture.componentInstance;
  }

  it('should describe the field with its hint', () => {
    const field = create({ hint: 'Aide' });
    expect(field.describedBy()).toBe(field.hintId);
  });

  it('should replace the hint with the error', () => {
    const field = create({ hint: 'Aide', error: 'Erreur' });
    expect(field.showsHint()).toBe(false);
    expect(field.describedBy()).toBe(field.errorId);
  });

  it('should describe nothing without hint or error', () => {
    expect(create().describedBy()).toBeNull();
  });

  it('should be disabled by the input or by the form', () => {
    const field = create();
    expect(field.isDisabled()).toBe(false);
    field.setDisabledState(true);
    expect(field.isDisabled()).toBe(true);
    field.setDisabledState(false);
    expect(create({ disabled: true }).isDisabled()).toBe(true);
  });

  it('should give each field its own ids', () => {
    expect(create().fieldId).not.toBe(create().fieldId);
  });
});
