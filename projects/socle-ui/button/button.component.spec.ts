import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ButtonComponent } from './button.component';

@Component({
  imports: [ButtonComponent],
  template: `
    <button
      uiButton
      type="button"
      variant="primary"
      size="lg"
      icon="bx-plus"
      [loading]="loading()"
      (click)="clicks = clicks + 1"
    >
      Ajouter
    </button>
    <a uiButton href="/aide" variant="ghost">Aide</a>
  `,
})
class Host {
  loading = signal(false);
  clicks = 0;
}

describe('ButtonComponent', () => {
  function mount() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture;
  }

  it('garde l element natif et applique variante, taille et icone', () => {
    const fixture = mount();
    const button = fixture.nativeElement.querySelector('button');

    expect(button.classList).toContain('ui-btn');
    expect(button.classList).toContain('ui-btn-primary');
    expect(button.classList).toContain('ui-btn-lg');
    expect(button.querySelector('.bx-plus')).not.toBeNull();
    expect(button.textContent).toContain('Ajouter');

    const link = fixture.nativeElement.querySelector('a');
    expect(link.classList).toContain('ui-btn-ghost');
    expect(link.getAttribute('href')).toBe('/aide');
  });

  it('annonce le chargement et bloque les clics', () => {
    const fixture = mount();
    const button = fixture.nativeElement.querySelector('button');

    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.querySelector('.ui-spinner')).not.toBeNull();
    expect(button.querySelector('.bx-plus')).toBeNull();

    button.click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
