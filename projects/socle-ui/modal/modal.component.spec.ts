import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { LayerUtility } from '@brice150/socle-ui/utils';
import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Supprimer la dépense');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not focus a field on open, unless asked', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        '.modal > .focus-anchor[cdkFocusInitial]',
      ),
    ).toBeTruthy();

    fixture.componentRef.setInput('autoFocus', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.focus-anchor')).toBeNull();
  });

  it('should render nothing while closed', () => {
    expect(fixture.nativeElement.querySelector('.modal')).toBeFalsy();
  });

  it('should render the title once opened', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.modal-title').textContent,
    ).toContain('Supprimer la dépense');
  });

  it('should widen with the medium size', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('size', 'medium');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.modal').classList).toContain(
      'is-medium',
    );
  });

  it('should stack above an overlay opened before it', () => {
    const before = LayerUtility.next();
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const backdrop = fixture.nativeElement.querySelector('.backdrop');
    const modal = fixture.nativeElement.querySelector('.modal');

    expect(Number(backdrop.style.zIndex)).toBeGreaterThan(before);
    expect(Number(modal.style.zIndex)).toBe(Number(backdrop.style.zIndex) + 1);
  });

  it('should close on the backdrop', () => {
    const closed = vi.fn();
    component.closed.subscribe(closed);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.backdrop').click();
    fixture.detectChanges();

    expect(component.open()).toBe(false);
    expect(closed).toHaveBeenCalled();
  });

  it('should go fullscreen landscape on a portrait phone and restore on close', async () => {
    const root = document.documentElement;
    const request = vi.fn(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        value: root,
      });
      return Promise.resolve();
    });
    const exit = vi.fn(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        value: null,
      });
      return Promise.resolve();
    });
    const lock = vi.fn(() => Promise.resolve());
    const unlock = vi.fn();
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      value: null,
    });
    Object.defineProperty(root, 'requestFullscreen', {
      configurable: true,
      value: request,
    });
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      value: exit,
    });
    Object.defineProperty(screen, 'orientation', {
      configurable: true,
      value: { lock, unlock },
    });
    const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
      (media: string) =>
        ({
          matches: true,
          media,
          onchange: null,
          addListener: () => undefined,
          removeListener: () => undefined,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          dispatchEvent: () => false,
        }) as MediaQueryList,
    );

    fixture.componentRef.setInput('landscape', true);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    await Promise.resolve();

    expect(request).toHaveBeenCalled();
    expect(lock).toHaveBeenCalledWith('landscape');
    expect(fixture.nativeElement.querySelector('.rotate-hint')).toBeTruthy();

    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();

    expect(unlock).toHaveBeenCalled();
    expect(exit).toHaveBeenCalled();
    matchMedia.mockRestore();
  });

  it('should not go fullscreen without the landscape option', () => {
    const request = vi.fn(() => Promise.resolve());
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: request,
    });

    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(request).not.toHaveBeenCalled();
  });
});
