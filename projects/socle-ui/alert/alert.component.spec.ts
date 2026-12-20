import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { AlertComponent } from './alert.component';

describe('AlertComponent', () => {
  function mount(inputs: Record<string, unknown> = {}) {
    TestBed.configureTestingModule({ imports: [AlertComponent] });
    const fixture = TestBed.createComponent(AlertComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('choisit role et icone selon le ton', () => {
    const info = mount({ title: 'À savoir' });
    expect(info.nativeElement.querySelector('[role="status"]')).not.toBeNull();
    expect(info.nativeElement.querySelector('.bx-info-circle')).not.toBeNull();
    expect(info.nativeElement.querySelector('.title').textContent).toBe(
      'À savoir',
    );

    TestBed.resetTestingModule();
    const danger = mount({ tone: 'danger' });
    expect(danger.nativeElement.querySelector('[role="alert"]')).not.toBeNull();

    TestBed.resetTestingModule();
    const quiet = mount({ live: false });
    expect(quiet.nativeElement.querySelector('[role]')).toBeNull();
  });

  it('se ferme quand on le demande', () => {
    const fixture = mount({ dismissible: true });
    const dismissed = vi.fn();
    fixture.componentInstance.dismissed.subscribe(dismissed);

    fixture.nativeElement
      .querySelector('button[aria-label="Fermer le message"]')
      .click();
    fixture.detectChanges();

    expect(dismissed).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.alert')).toBeNull();
  });
});
