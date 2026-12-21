import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { UI_COUNTRY_NAME } from '@brice150/socle-ui';
import { WorldMapService } from './world-map.service';
import { GeoMapComponent, GeoMapPoint } from './geo-map.component';

const SHAPES = {
  '250': { d: 'M175 39L188 39L188 48Z', b: [175, 39, 188, 48] },
  '620': { d: 'M171 46L183 46L183 54Z', b: [171, 46, 183, 54] },
};

const shapeFill = (element: Element): string =>
  (element as unknown as HTMLElement).style.getPropertyValue('--geo-fill');

describe('GeoMapComponent', () => {
  let component: GeoMapComponent;
  let fixture: ComponentFixture<GeoMapComponent>;

  async function mount(
    inputs: Record<string, unknown> = {},
    status: 'loading' | 'ready' | 'error' = 'ready',
  ): Promise<void> {
    TestBed.resetTestingModule();

    await configureTestBed({
      imports: [GeoMapComponent],
      providers: [
        {
          provide: WorldMapService,
          useValue: { getShapes: () => of(SHAPES), status: signal(status) },
        },
        {
          provide: UI_COUNTRY_NAME,
          useValue: (code: string) => (code === '250' ? 'France' : null),
        },
      ],
    });

    fixture = TestBed.createComponent(GeoMapComponent);
    component = fixture.componentInstance;
    Object.entries(inputs).forEach(([key, value]) =>
      fixture.componentRef.setInput(key, value),
    );
    fixture.detectChanges();
  }

  beforeEach(() => mount());

  describe('chargement', () => {
    it('annonce le chargement des formes', async () => {
      await mount({}, 'loading');
      const map: HTMLElement = fixture.nativeElement.querySelector('.map');
      expect(map.getAttribute('aria-busy')).toBe('true');
      expect(map.textContent).toContain('Chargement de la carte');
    });

    it('signale une carte indisponible', async () => {
      await mount({}, 'error');
      const alert = fixture.nativeElement.querySelector('[role="alert"]');
      expect(alert?.textContent).toContain('n’a pas pu être chargée');
    });

    it('n’affiche aucun message une fois la carte prête', () => {
      expect(fixture.nativeElement.querySelector('.map-state')).toBeNull();
    });
  });

  describe('monde', () => {
    it('cadre la planete entiere', () => {
      expect(component.viewBox()).toBe('0 0 360 180');
      expect(component.scaleX()).toBe(1);
      expect(component.aspect()).toBe(2);
    });

    it('dessine un trace par pays', () => {
      const paths = (fixture.nativeElement as HTMLElement).querySelectorAll(
        'path.shape',
      );

      expect(paths).toHaveLength(2);
      expect(paths[0].getAttribute('d')).toBe(SHAPES['250'].d);
    });

    it('colore selon l etat et nomme au survol', async () => {
      await mount({
        tones: { '250': 'visited', '620': 'wishlist' },
        titles: { '250': 'France — Visité' },
      });
      const paths = (fixture.nativeElement as HTMLElement).querySelectorAll(
        'path.shape',
      );

      expect(shapeFill(paths[0])).toBe(component.visitedColor);
      expect(shapeFill(paths[1])).toBe(component.wishlistColor);
      expect(paths[0].getAttribute('data-geo-title')).toBe('France — Visité');
    });

    it('nomme un pays sans etat par son nom seul', () => {
      const path = (fixture.nativeElement as HTMLElement).querySelector(
        'path.shape',
      );

      expect(path?.getAttribute('data-geo-title')).toBe('France');
    });

    it('ouvre une bulle au survol et la referme en sortant', async () => {
      await mount({ titles: { '250': 'France\nVisité' } });
      const element = fixture.nativeElement as HTMLElement;

      element
        .querySelector('path.shape')!
        .dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
      fixture.detectChanges();

      expect(component.hint()?.lines).toEqual(['France', 'Visité']);
      expect(element.querySelector('.map-tip')?.textContent).toContain(
        'Visité',
      );

      component.clearHint();
      fixture.detectChanges();

      expect(element.querySelector('.map-tip')).toBeNull();
    });

    it('laisse en gris un pays sans etat', () => {
      const path = (fixture.nativeElement as HTMLElement).querySelector(
        'path.shape',
      )!;

      expect(shapeFill(path)).toContain('rgba');
      expect(path.classList.contains('is-clickable')).toBe(false);
    });

    it('colore a part un pays habite', async () => {
      await mount({ tones: { '250': 'lived' } });
      const path = (fixture.nativeElement as HTMLElement).querySelector(
        'path.shape',
      )!;

      expect(shapeFill(path)).toBe(component.livedColor);
      expect(component.livedColor).not.toBe(component.visitedColor);
    });

    it('ouvre le pays au clic sur un pays connu', async () => {
      const selected = vi.fn();
      await mount({ tones: { '250': 'visited' } });
      component.selectCountry.subscribe(selected);
      const paths = (fixture.nativeElement as HTMLElement).querySelectorAll(
        'path.shape',
      );

      expect(paths[0].classList.contains('is-clickable')).toBe(true);
      expect(paths[1].classList.contains('is-clickable')).toBe(false);

      paths[0].dispatchEvent(new MouseEvent('click'));
      paths[1].dispatchEvent(new MouseEvent('click'));

      expect(selected).toHaveBeenCalledExactlyOnceWith('250');
    });

    it('ne rouvre pas le pays deja consulte', async () => {
      const selected = vi.fn();
      await mount({ tones: { '250': 'visited' }, focus: '250' });
      component.selectCountry.subscribe(selected);

      (fixture.nativeElement as HTMLElement)
        .querySelector('path.is-focused')!
        .dispatchEvent(new MouseEvent('click'));

      expect(selected).not.toHaveBeenCalled();
    });
  });

  describe('pays', () => {
    it('cadre le pays et corrige la largeur selon la latitude', async () => {
      await mount({ focus: '250' });

      expect(component.scaleX()).toBeCloseTo(
        Math.cos((46.5 * Math.PI) / 180),
        3,
      );
      expect(component.aspect()).toBeGreaterThan(0.5);
      expect(component.viewBox().split(' ')).toHaveLength(4);
    });

    it('cadre un continent entier', async () => {
      await mount({ region: 'Europe' });

      expect(component.viewBox().split(' ').map(Number)[2]).toBeLessThan(120);
      expect(component.scaleX()).toBeLessThan(1);

      await mount({});

      expect(component.viewBox()).toBe('0 0 360 180');
    });

    it('souligne le pays consulte', async () => {
      await mount({ focus: '250' });
      const focused = (fixture.nativeElement as HTMLElement).querySelectorAll(
        'path.is-focused',
      );

      expect(focused).toHaveLength(1);
    });

    it('place une pastille par ville et previent du clic', async () => {
      const points: GeoMapPoint[] = [
        {
          id: 'c1',
          latitude: 48.85,
          longitude: 2.35,
          tone: 'visited',
          title: 'Paris — Visitée',
        },
      ];
      const selected = vi.fn();
      await mount({ focus: '250', points });
      component.selectCity.subscribe(selected);

      const circle = (fixture.nativeElement as HTMLElement).querySelector(
        'circle.point',
      )!;

      expect(Number(circle.getAttribute('cy'))).toBeCloseTo(41.15, 2);
      expect(Number(circle.getAttribute('cx'))).toBeCloseTo(
        182.35 * component.scaleX(),
        2,
      );
      expect(circle.getAttribute('data-geo-title')).toBe('Paris — Visitée');

      circle.dispatchEvent(new MouseEvent('click'));

      expect(selected).toHaveBeenCalledWith('c1');
    });

    it('elargit le cadre jusqu a une ville hors du pays', async () => {
      await mount({
        focus: '250',
        points: [
          {
            id: 'c1',
            latitude: 4.9,
            longitude: -52.3,
            tone: 'wishlist',
            title: 'Cayenne',
          },
        ],
      });
      const [, y, , height] = component.viewBox().split(' ').map(Number);

      expect(y + height).toBeGreaterThan(85);
    });
  });

  describe('zoom', () => {
    it('ignore la molette hors du plein ecran', () => {
      const before = component.viewBox();

      component.onWheel(new WheelEvent('wheel', { deltaY: -100 }));

      expect(component.viewBox()).toBe(before);
    });

    it('resserre le cadre a la molette en plein ecran', () => {
      component.fullscreen.set(true);

      component.onWheel(new WheelEvent('wheel', { deltaY: -100 }));

      const width = Number(component.viewBox().split(' ')[2]);

      expect(width).toBeLessThan(360);
    });

    it('ne depasse jamais le cadre de depart', () => {
      component.fullscreen.set(true);

      for (let index = 0; index < 20; index++) {
        component.onWheel(new WheelEvent('wheel', { deltaY: -100 }));
      }

      const width = Number(component.viewBox().split(' ')[2]);

      expect(width).toBeGreaterThanOrEqual(360 / 8);
    });

    it('revient au cadre de depart en quittant le plein ecran', () => {
      component.fullscreen.set(true);
      component.onWheel(new WheelEvent('wheel', { deltaY: -100 }));
      component.toggleFullscreen();

      expect(component.viewBox()).toBe('0 0 360 180');
    });
  });
});
