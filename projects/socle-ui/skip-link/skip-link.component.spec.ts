import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { SkipLinkComponent } from './skip-link.component';

describe('SkipLinkComponent', () => {
  afterEach(() => document.getElementById('contenu')?.remove());

  it('place le focus sur la cible', () => {
    const main = document.createElement('main');
    main.id = 'contenu';
    document.body.appendChild(main);
    TestBed.configureTestingModule({ imports: [SkipLinkComponent] });
    const fixture = TestBed.createComponent(SkipLinkComponent);
    fixture.componentRef.setInput('target', 'contenu');
    fixture.detectChanges();
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe('#contenu');
    expect(link.textContent).toBe('Aller au contenu');
    link.click();

    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(main);
  });
});
