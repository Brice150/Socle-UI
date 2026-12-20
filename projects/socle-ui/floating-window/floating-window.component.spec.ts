import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { ScrollLockUtility } from '@brice150/socle-ui/utils';
import { FloatingWindowComponent } from './floating-window.component';

describe('FloatingWindowComponent', () => {
  let component: FloatingWindowComponent;
  let fixture: ComponentFixture<FloatingWindowComponent>;

  async function mount(open = true): Promise<void> {
    TestBed.resetTestingModule();
    await configureTestBed({ imports: [FloatingWindowComponent] });

    fixture = TestBed.createComponent(FloatingWindowComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Assistant IA');
    fixture.componentRef.setInput('open', open);
    fixture.detectChanges();
  }

  beforeEach(() => mount());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ferme la fenetre et previent l appelant', async () => {
    const closed = vi.fn();
    component.closed.subscribe(closed);

    component.close();

    expect(component.open()).toBe(false);
    expect(closed).toHaveBeenCalledOnce();
  });

  it('remonte la fenetre au premier plan', async () => {
    const first = component.layer();

    component.bringToFront();

    expect(component.layer()).toBeGreaterThan(first);
  });

  it('occupe l ecran en plein ecran sans se deplacer', () => {
    component.position.set({ x: 40, y: -20 });
    fixture.componentRef.setInput('expanded', true);
    fixture.detectChanges();

    const frame: HTMLElement = fixture.nativeElement.querySelector('.window');

    expect(frame.classList).toContain('is-expanded');
    expect(frame.style.width).toBe('');
    expect(frame.style.height).toBe('');
    expect(component.position()).toEqual({ x: 0, y: 0 });
  });

  it('retient la position apres un deplacement', () => {
    component.onDragEnded({
      source: { getFreeDragPosition: () => ({ x: 40, y: -20 }) },
    } as unknown as Parameters<FloatingWindowComponent['onDragEnded']>[0]);

    expect(component.position()).toEqual({ x: 40, y: -20 });
  });

  it('garde la fenetre entierement visible', () => {
    const dimensions = { width: 400, height: 300 } as DOMRect;

    expect(
      component.constrainPosition(
        { x: -500, y: -500 },
        null as never,
        dimensions,
      ),
    ).toEqual({ x: 14, y: 14 });

    const far = component.constrainPosition(
      { x: 99999, y: 99999 },
      null as never,
      dimensions,
    );

    expect(far.x).toBe(window.innerWidth - 414);
    expect(far.y).toBe(window.innerHeight - 314);
  });

  it('suit le point de saisie plutot que le coin de la fenetre', () => {
    const frame = fixture.nativeElement.querySelector(`.window`) as HTMLElement;
    const rect = frame.getBoundingClientRect();

    frame.dispatchEvent(
      new PointerEvent('pointerdown', {
        clientX: rect.left + 120,
        clientY: rect.top + 30,
      }),
    );

    const dimensions = { width: 200, height: 150 } as DOMRect;
    const placed = component.constrainPosition(
      { x: 400, y: 300 },
      null as never,
      dimensions,
    );

    expect(placed).toEqual({ x: 280, y: 270 });
  });

  it('ne retient aucun point de saisie sans fenetre affichee', async () => {
    await mount(false);

    component.onPointerDown(
      new PointerEvent('pointerdown', { clientX: 500, clientY: 500 }),
    );

    expect(
      component.constrainPosition(
        { x: 100, y: 100 },
        null as never,
        { width: 200, height: 150 } as DOMRect,
      ),
    ).toEqual({ x: 100, y: 100 });
  });

  describe('fenetre sortie de l ecran', () => {
    function frameAt(rect: Partial<DOMRect>): void {
      const frame = fixture.nativeElement.querySelector(
        '.window',
      ) as HTMLElement;
      vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue(rect as DOMRect);
    }

    function dragTo(x: number, y: number): void {
      component.onDragStarted();

      expect(component.dragging()).toBe(true);

      component.onDragEnded({
        source: { getFreeDragPosition: () => ({ x, y }) },
      } as unknown as Parameters<FloatingWindowComponent['onDragEnded']>[0]);
    }

    it('ramene la fenetre dans l ecran apres un deplacement', () => {
      frameAt({ left: -30, top: 900, width: 300, height: 200 });

      dragTo(10, 10);

      expect(component.dragging()).toBe(false);
      expect(component.position()).toEqual({
        x: 10 + 44,
        y: 10 + (window.innerHeight - 214 - 900),
      });
    });

    it('ne touche pas une fenetre deja visible', () => {
      frameAt({ left: 100, top: 100, width: 300, height: 200 });

      dragTo(25, 35);

      expect(component.position()).toEqual({ x: 25, y: 35 });
    });

    it('ignore une fenetre sans hauteur mesuree', () => {
      frameAt({ left: -30, top: -30, width: 300, height: 0 });

      dragTo(25, 35);

      expect(component.position()).toEqual({ x: 25, y: 35 });
    });
  });

  describe('ecran reduit', () => {
    let viewport: EventTarget & { height: number; offsetTop: number };
    let mediaListener: (() => void) | undefined;
    let compactScreen: boolean;

    beforeEach(async () => {
      compactScreen = false;
      mediaListener = undefined;
      viewport = Object.assign(new EventTarget(), {
        height: 500,
        offsetTop: 0,
      });
      Object.defineProperty(window, 'visualViewport', {
        configurable: true,
        value: viewport,
      });
      vi.stubGlobal('matchMedia', (media: string) => ({
        media,
        get matches() {
          return compactScreen;
        },
        addEventListener: (_: string, listener: () => void) =>
          (mediaListener = listener),
        removeEventListener: vi.fn(),
      }));
      await mount();
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(window, 'visualViewport');
    });

    it('dimensionne la feuille selon la zone visible', () => {
      expect(component.sheetHeight()).toBe(440);
      expect(component.keyboardInset()).toBe(
        Math.max(0, window.innerHeight - 500),
      );
    });

    it('suit l apparition du clavier virtuel', () => {
      viewport.height = 300;
      viewport.offsetTop = 20;

      viewport.dispatchEvent(new Event('resize'));

      expect(component.sheetHeight()).toBe(264);
      expect(component.keyboardInset()).toBe(
        Math.max(0, window.innerHeight - 320),
      );
    });

    it('recale la fenetre flottante sauf pendant un glisser', () => {
      const frame = fixture.nativeElement.querySelector(
        '.window',
      ) as HTMLElement;
      vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue({
        left: -10,
        top: 100,
        width: 300,
        height: 200,
      } as DOMRect);

      component.onDragStarted();
      viewport.dispatchEvent(new Event('scroll'));

      expect(component.position()).toEqual({ x: 0, y: 0 });

      component.dragging.set(false);
      viewport.dispatchEvent(new Event('scroll'));

      expect(component.position()).toEqual({ x: 24, y: 0 });
    });

    it('colle la fenetre en bas quand l ecran devient etroit', () => {
      component.position.set({ x: 80, y: 60 });
      compactScreen = true;

      mediaListener?.();
      fixture.detectChanges();

      expect(component.compact()).toBe(true);
      expect(component.position()).toEqual({ x: 0, y: 0 });
      expect(fixture.nativeElement.querySelector('.backdrop')).toBeTruthy();

      component.position.set({ x: 5, y: 5 });
      viewport.dispatchEvent(new Event('resize'));

      expect(component.position()).toEqual({ x: 5, y: 5 });
    });

    it('bloque le defilement de la page tant que le volet est ouvert', () => {
      expect(ScrollLockUtility.isLocked()).toBe(false);

      compactScreen = true;
      mediaListener?.();
      fixture.detectChanges();
      expect(ScrollLockUtility.isLocked()).toBe(true);

      fixture.componentRef.setInput('open', false);
      fixture.detectChanges();
      expect(ScrollLockUtility.isLocked()).toBe(false);

      fixture.componentRef.setInput('open', true);
      fixture.detectChanges();
      expect(ScrollLockUtility.isLocked()).toBe(true);

      fixture.destroy();
      expect(ScrollLockUtility.isLocked()).toBe(false);
    });

    it('cesse d ecouter la zone visible a la destruction', () => {
      const remove = vi.spyOn(viewport, 'removeEventListener');

      fixture.destroy();

      expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
    });
  });
});
