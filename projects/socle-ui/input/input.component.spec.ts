import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { InputComponent } from './input.component';

describe('InputComponent', () => {
  let component: InputComponent;
  let fixture: ComponentFixture<InputComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(InputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Montant');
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
    input.value = '86,40';
    input.dispatchEvent(new Event('input'));

    expect(component.value()).toBe('86,40');
    expect(onChange).toHaveBeenCalledWith('86,40');
  });

  it('should take the value written by the form', () => {
    component.writeValue('720');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input').value).toBe('720');
  });

  describe('type number', () => {
    let input: HTMLInputElement;
    let onChange: ReturnType<typeof vi.fn<(value: string) => void>>;

    beforeEach(() => {
      fixture.componentRef.setInput('type', 'number');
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

    it('should keep a trailing comma while typing', () => {
      type('72,');

      expect(input.value).toBe('72,');
      expect(onChange).toHaveBeenLastCalledWith('72');

      type('72,5');

      expect(input.value).toBe('72,5');
      expect(onChange).toHaveBeenLastCalledWith('72.5');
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
      expect(onChange).toHaveBeenLastCalledWith('72.5');
    });

    it('should drop letters, spaces and a second separator', () => {
      type('1 2a0,5,3', 5);

      expect(input.value).toBe('120,53');
      expect(input.selectionStart).toBe(3);
      expect(onChange).toHaveBeenLastCalledWith('120.53');
    });

    it('should send nothing for an incomplete number', () => {
      type('-');

      expect(input.value).toBe('-');
      expect(onChange).toHaveBeenLastCalledWith('');
    });

    it('should show a value from the form with a comma', () => {
      component.writeValue(86.4 as unknown as string);
      fixture.detectChanges();

      expect(input.value).toBe('86,4');
    });
  });

  it('should show the error instead of the hint', () => {
    fixture.componentRef.setInput('hint', 'Montant TTC');
    fixture.componentRef.setInput('error', 'Le montant est obligatoire');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.ui-hint')).toBeFalsy();
    expect(
      fixture.nativeElement.querySelector('.ui-error').textContent,
    ).toContain('obligatoire');
    expect(
      fixture.nativeElement.querySelector('.ui-control').classList,
    ).toContain('is-invalid');
  });

  it('should render a textarea when multiline', () => {
    fixture.componentRef.setInput('multiline', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('textarea')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('input')).toBeFalsy();
  });

  it('should disable itself from the form', () => {
    component.setDisabledState(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('input').disabled).toBe(true);
  });
  describe('submitOnEnter', () => {
    let textarea: HTMLTextAreaElement;
    let submitted: ReturnType<typeof vi.fn<() => void>>;

    beforeEach(() => {
      fixture.componentRef.setInput('multiline', true);
      fixture.componentRef.setInput('submitOnEnter', true);
      fixture.detectChanges();
      submitted = vi.fn<() => void>();
      component.submitted.subscribe(submitted);
      textarea = fixture.nativeElement.querySelector('textarea');
    });

    const pressEnter = (init: KeyboardEventInit = {}): KeyboardEvent => {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        cancelable: true,
        ...init,
      });
      textarea.dispatchEvent(event);
      return event;
    };

    it('should submit on Enter without inserting a newline', () => {
      textarea.value = 'Acheter du pain';
      const event = pressEnter();

      expect(submitted).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
      expect(textarea.value).toBe('Acheter du pain');
    });

    it.each(['ctrlKey', 'altKey'])(
      'should insert a newline on %s + Enter',
      (modifier) => {
        const onChange = vi.fn();
        component.registerOnChange(onChange);
        textarea.value = 'ligne 1';
        textarea.setSelectionRange(7, 7);

        pressEnter({ [modifier]: true });

        expect(submitted).not.toHaveBeenCalled();
        expect(textarea.value).toBe('ligne 1\n');
        expect(component.value()).toBe('ligne 1\n');
        expect(onChange).toHaveBeenCalledWith('ligne 1\n');
      },
    );

    it('should let Shift + Enter insert a native newline', () => {
      const event = pressEnter({ shiftKey: true });

      expect(submitted).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    });
  });

  it('should keep native newlines on Enter without submitOnEnter', () => {
    fixture.componentRef.setInput('multiline', true);
    fixture.detectChanges();
    const submitted = vi.fn<() => void>();
    component.submitted.subscribe(submitted);
    const event = new KeyboardEvent('keydown', {
      key: 'Enter',
      cancelable: true,
    });
    fixture.nativeElement.querySelector('textarea').dispatchEvent(event);

    expect(submitted).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});
