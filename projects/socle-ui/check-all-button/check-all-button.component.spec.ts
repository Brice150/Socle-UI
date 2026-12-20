import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { CheckAllButtonComponent } from './check-all-button.component';

describe('CheckAllButtonComponent', () => {
  let component: CheckAllButtonComponent;
  let fixture: ComponentFixture<CheckAllButtonComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(CheckAllButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should offer to check everything by default', () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    expect(button.textContent).toContain('Tout cocher');
    expect(button.querySelector('i')?.classList).toContain('bx-checkbox');
    expect(button.classList).not.toContain('ui-btn-ghost');
  });

  it('should offer to uncheck everything once all is checked', () => {
    fixture.componentRef.setInput('allChecked', true);
    fixture.componentRef.setInput('ghost', true);
    fixture.detectChanges();

    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');

    expect(button.textContent).toContain('Tout décocher');
    expect(button.querySelector('i')?.classList).toContain(
      'bx-checkbox-checked',
    );
    expect(button.classList).toContain('ui-btn-ghost');
  });

  it('should emit on click', () => {
    let emitted = 0;
    component.toggleAll.subscribe(() => emitted++);

    fixture.nativeElement.querySelector('button').click();

    expect(emitted).toBe(1);
  });
});
