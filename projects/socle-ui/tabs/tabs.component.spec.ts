import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TabComponent, TabsComponent } from './tabs.component';

@Component({
  imports: [TabsComponent, TabComponent],
  template: `
    <ui-tabs label="Profil" [(selected)]="selected">
      <ui-tab label="Infos"><p>Contenu infos</p></ui-tab>
      <ui-tab label="Archives" [disabled]="true"><p>Archives</p></ui-tab>
      <ui-tab label="Sécurité" [count]="2"><p>Contenu sécurité</p></ui-tab>
    </ui-tabs>
  `,
})
class Host {
  selected = signal(0);
}

describe('TabsComponent', () => {
  function mount() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture;
  }

  it('relie onglets et panneaux et n affiche que le panneau actif', () => {
    const fixture = mount();
    const element = fixture.nativeElement as HTMLElement;
    const tabs = element.querySelectorAll('[role="tab"]');
    const panels = element.querySelectorAll('[role="tabpanel"]');

    expect(
      element.querySelector('[role="tablist"]')?.getAttribute('aria-label'),
    ).toBe('Profil');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('aria-controls')).toBe(panels[0].id);
    expect(panels[0].getAttribute('aria-labelledby')).toBe(tabs[0].id);
    expect((panels[2] as HTMLElement).hidden).toBe(true);
    expect(element.textContent).toContain('Contenu infos');
    expect(element.textContent).not.toContain('Contenu sécurité');
    expect(tabs[2].querySelector('.ui-chip-count')?.textContent).toBe('2');
  });

  it('change d onglet au clic et aux fleches en sautant les desactives', () => {
    const fixture = mount();
    const element = fixture.nativeElement as HTMLElement;
    const list = element.querySelector('[role="tablist"]')!;
    const tabs = element.querySelectorAll<HTMLButtonElement>('[role="tab"]');

    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe(2);
    expect(document.activeElement === tabs[2] || !tabs[2].isConnected).toBe(
      true,
    );
    expect(element.textContent).toContain('Contenu sécurité');

    list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe(0);

    tabs[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBe(0);
  });
});
