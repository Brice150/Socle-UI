import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SpinnerComponent } from './spinner.component';

describe('SpinnerComponent', () => {
  it('annonce un libelle masque par defaut', () => {
    TestBed.configureTestingModule({ imports: [SpinnerComponent] });
    const fixture = TestBed.createComponent(SpinnerComponent);
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.getAttribute('role')).toBe('status');
    expect(element.querySelector('.ui-spinner-sm')).not.toBeNull();
    expect(element.querySelector('.visually-hidden')?.textContent).toBe(
      'Chargement en cours',
    );

    fixture.componentRef.setInput('showLabel', true);
    fixture.detectChanges();
    expect(element.querySelector('.visually-hidden')).toBeNull();
  });
});
