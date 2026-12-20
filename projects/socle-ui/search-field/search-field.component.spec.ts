import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { SearchFieldComponent } from './search-field.component';

describe('SearchFieldComponent', () => {
  let component: SearchFieldComponent;
  let fixture: ComponentFixture<SearchFieldComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SearchFieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the shortcut while empty', () => {
    fixture.componentRef.setInput('shortcut', 'Ctrl K');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.clear')).toBeFalsy();
    expect(
      fixture.nativeElement.querySelector('.ui-control-suffix').textContent,
    ).toContain('Ctrl K');
  });

  it('should swap the shortcut for the clear button once typed', () => {
    fixture.componentRef.setInput('shortcut', 'Ctrl K');
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');
    input.value = 'loyer';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.value()).toBe('loyer');
    expect(
      fixture.nativeElement.querySelector('.ui-control-suffix'),
    ).toBeFalsy();
    expect(fixture.nativeElement.querySelector('.clear')).toBeTruthy();
  });

  it('should clear the value', () => {
    const cleared = vi.fn();
    component.cleared.subscribe(cleared);
    fixture.componentRef.setInput('value', 'loyer');
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.clear').click();
    fixture.detectChanges();

    expect(component.value()).toBe('');
    expect(cleared).toHaveBeenCalled();
  });
});
