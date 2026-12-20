import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { BreadcrumbComponent, UiBreadcrumbItem } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  function render(items: UiBreadcrumbItem[]): HTMLElement {
    TestBed.configureTestingModule({
      imports: [BreadcrumbComponent],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(BreadcrumbComponent);
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('ne montre rien pour un seul niveau', () => {
    expect(
      render([{ label: 'Accueil', url: '/' }]).querySelector('nav'),
    ).toBeNull();
  });

  it('liste les parents en liens et marque la page en cours', () => {
    const element = render([
      { label: 'Accueil', url: '/' },
      { label: 'Organisation', url: '/organization' },
      { label: 'Tâches', url: '/organization/tasks' },
    ]);

    const nav = element.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).toBe("Fil d'Ariane");
    expect(nav.querySelectorAll('ol > li')).toHaveLength(3);
    expect(
      [...nav.querySelectorAll('a')].map((link) => link.getAttribute('href')),
    ).toEqual(['/', '/organization']);

    const current = nav.querySelector('[aria-current="page"]')!;
    expect(current.tagName).toBe('SPAN');
    expect(current.textContent?.trim()).toBe('Tâches');
  });

  it('raccourcit un libelle trop long en gardant le texte entier en infobulle', () => {
    const label = 'Un titre de page vraiment beaucoup trop long pour la barre';
    const element = render([
      { label, url: '/a' },
      { label: 'Fin', url: '/a/b' },
    ]);

    const link = element.querySelector('a')!;
    expect(link.textContent!.trim().length).toBeLessThanOrEqual(41);
    expect(link.getAttribute('title')).toBe(label);
  });
});
