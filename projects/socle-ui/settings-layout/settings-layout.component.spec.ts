import { afterEach, describe, expect, it, vi } from 'vitest';
import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { configureTestBed } from '../testing/test-setup';
import {
  SettingsLayoutComponent,
  SettingsSection,
} from './settings-layout.component';

const SECTIONS: SettingsSection[] = [
  { key: 'theme', title: 'Apparence', icon: 'bxs-palette', group: 'Affichage' },
  { key: 'friends', title: 'Amis', icon: 'bxs-group', group: 'Moi', alert: 1 },
  { key: 'badges', title: 'Badges', icon: 'bxs-award', group: 'Moi' },
];

describe('SettingsLayoutComponent', () => {
  let component: SettingsLayoutComponent;
  let fixture: ComponentFixture<SettingsLayoutComponent>;
  let router: Router;

  const element = () => fixture.nativeElement as HTMLElement;
  const items = () =>
    Array.from(element().querySelectorAll<HTMLButtonElement>('nav button'));

  async function build(mobile: boolean, url = '/'): Promise<void> {
    vi.stubGlobal('matchMedia', () => ({
      matches: mobile,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    await configureTestBed();
    router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    fixture = TestBed.createComponent(SettingsLayoutComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('sections', SECTIONS);
    await fixture.whenStable();
  }

  afterEach(() => vi.unstubAllGlobals());

  it('affiche le menu et la première rubrique sur grand écran', async () => {
    await build(false);

    expect(items().length).toBe(3);
    expect(component.current()?.key).toBe('theme');
    expect(
      element().querySelector('.ui-settings-title')?.textContent,
    ).toContain('Apparence');
    expect(element().querySelector('.ui-settings-group-title')).toBeFalsy();
  });

  it('liste les rubriques par groupe sur téléphone, sans en ouvrir', async () => {
    await build(true);

    expect(component.current()).toBeUndefined();
    expect(element().querySelector('.ui-settings-content')).toBeFalsy();
    expect(
      Array.from(element().querySelectorAll('.ui-settings-group-title')).map(
        (title) => title.textContent?.trim(),
      ),
    ).toEqual(['Affichage', 'Moi']);
  });

  it('ouvre une rubrique seule, puis revient à la liste', async () => {
    await build(true);

    items()[2].click();
    await fixture.whenStable();

    expect(router.url).toBe('/?section=badges');
    expect(component.detail()).toBe(true);
    expect(element().querySelector('nav')).toBeFalsy();

    const back = vi.spyOn(TestBed.inject(Location), 'back');
    vi.spyOn(TestBed.inject(Location), 'getState').mockReturnValue({
      uiSettingsFromList: true,
    });
    element().querySelector<HTMLButtonElement>('.ui-settings-back')!.click();

    expect(back).toHaveBeenCalled();
  });

  it('revient à la liste après un lien direct, sans quitter la page', async () => {
    await build(true, '/?section=friends');

    expect(component.current()?.key).toBe('friends');

    component.back();
    await fixture.whenStable();

    expect(router.url).toBe('/');
    expect(items().length).toBe(3);
  });

  it('remplace l’adresse sur grand écran', async () => {
    await build(false);
    const navigate = vi.spyOn(router, 'navigate');

    component.open('friends');

    expect(navigate).toHaveBeenCalledWith(
      [],
      expect.objectContaining({
        queryParams: { section: 'friends' },
        replaceUrl: true,
      }),
    );
  });
});
