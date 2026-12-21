import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { TextareaComponent } from './textarea.component';

describe('TextareaComponent', () => {
  let component: TextareaComponent;
  let fixture: ComponentFixture<TextareaComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(TextareaComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Note');
    fixture.detectChanges();
  });

  it('should render a labelled textarea', () => {
    const textarea: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('textarea');

    expect(textarea).toBeTruthy();
    expect(fixture.nativeElement.querySelector('input')).toBeFalsy();
    expect(fixture.nativeElement.querySelector('label').htmlFor).toBe(
      textarea.id,
    );
  });

  it('should push typed values to the form', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    const textarea: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('textarea');

    textarea.value = 'ligne 1\nligne 2';
    textarea.dispatchEvent(new Event('input'));

    expect(component.value()).toBe('ligne 1\nligne 2');
    expect(onChange).toHaveBeenCalledWith('ligne 1\nligne 2');
  });

  it('should start on one line and grow when autoGrow', () => {
    const control = fixture.nativeElement.querySelector('.ui-control');
    expect(control.classList).toContain('ui-control-multiline');

    fixture.componentRef.setInput('autoGrow', true);
    fixture.detectChanges();

    expect(control.classList).toContain('ui-control-autogrow');
    expect(fixture.nativeElement.querySelector('textarea').rows).toBe(1);
  });

  describe('submitOnEnter', () => {
    let textarea: HTMLTextAreaElement;
    let submitted: ReturnType<typeof vi.fn<() => void>>;

    beforeEach(() => {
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
