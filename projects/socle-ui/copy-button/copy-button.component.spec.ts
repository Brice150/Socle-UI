import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButtonComponent } from './copy-button.component';

describe('CopyButtonComponent', () => {
  afterEach(() => vi.restoreAllMocks());

  function mount(writeText: (text: string) => Promise<void>) {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn(writeText) },
      configurable: true,
    });
    TestBed.configureTestingModule({ imports: [CopyButtonComponent] });
    const fixture = TestBed.createComponent(CopyButtonComponent);
    fixture.componentRef.setInput('value', 'LIFE-2026');
    fixture.detectChanges();
    return fixture;
  }

  it('copie la valeur et annonce le succes', async () => {
    const fixture = mount(() => Promise.resolve());
    const copied = vi.fn();
    fixture.componentInstance.copied.subscribe(copied);

    await fixture.componentInstance.copy();
    fixture.detectChanges();

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('LIFE-2026');
    expect(copied).toHaveBeenCalledWith('LIFE-2026');
    expect(
      fixture.nativeElement.querySelector('[aria-live]').textContent.trim(),
    ).toBe('Copié');
    expect(fixture.nativeElement.querySelector('.bx-check')).not.toBeNull();
  });

  it('annonce l echec', async () => {
    const fixture = mount(() => Promise.reject(new Error('refus')));

    await fixture.componentInstance.copy();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[aria-live]').textContent.trim(),
    ).toBe('Copie impossible');
  });
});
