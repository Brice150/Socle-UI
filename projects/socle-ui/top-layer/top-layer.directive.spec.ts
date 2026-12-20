import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { TopLayerDirective } from './top-layer.directive';

@Component({
  imports: [TopLayerDirective],
  template: '<div uiTopLayer>Bulle</div>',
})
class HostComponent {}

describe('TopLayerDirective', () => {
  const original = HTMLElement.prototype.showPopover;

  afterEach(() => {
    HTMLElement.prototype.showPopover = original;
  });

  it('passe l element dans la couche superieure', async () => {
    const showPopover = vi.fn();
    HTMLElement.prototype.showPopover = showPopover;
    await configureTestBed({ imports: [HostComponent] });

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const bubble = (fixture.nativeElement as HTMLElement).querySelector('div')!;
    expect(bubble.getAttribute('popover')).toBe('manual');
    expect(showPopover).toHaveBeenCalledOnce();
    expect(showPopover.mock.contexts[0]).toBe(bubble);
  });

  it('reste affiche sans la couche superieure', async () => {
    HTMLElement.prototype.showPopover = undefined as unknown as typeof original;
    await configureTestBed({ imports: [HostComponent] });

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toBe('Bulle');
  });
});
