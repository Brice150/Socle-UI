import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { SearchComponent } from './search.component';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the clear button once typed', () => {
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');
    expect(fixture.nativeElement.querySelector('.clear')).toBeFalsy();

    input.value = 'loyer';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.value()).toBe('loyer');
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
