import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { configureTestBed } from '../testing/test-setup';
import { AvatarComponent } from './avatar.component';

interface AvatarInputs {
  name?: string;
  color?: string;
  photo?: string;
  size?: number;
  tooltip?: boolean;
  emoji?: string;
}

describe('AvatarComponent', () => {
  let component: AvatarComponent;
  let fixture: ComponentFixture<AvatarComponent>;

  async function mount(inputs: AvatarInputs = {}): Promise<void> {
    TestBed.resetTestingModule();
    await configureTestBed({ imports: [AvatarComponent] });

    fixture = TestBed.createComponent(AvatarComponent);
    component = fixture.componentInstance;
    Object.entries(inputs).forEach(([key, value]) =>
      fixture.componentRef.setInput(key, value),
    );
    fixture.detectChanges();
  }

  beforeEach(() => TestBed.resetTestingModule());

  describe('initiale', () => {
    it('rend la premiere lettre en majuscule', async () => {
      await mount({ name: '  alice  ' });

      expect(component.letter()).toBe('A');
    });

    it('rend un point d interrogation sans nom', async () => {
      await mount({ name: '   ' });

      expect(component.letter()).toBe('?');
    });

    it('rend un point d interrogation quand le nom manque', async () => {
      await mount({ name: undefined });

      expect(component.letter()).toBe('?');
    });
  });

  describe('photo', () => {
    it('affiche la photo quand elle est fournie', async () => {
      await mount({ photo: 'alice.png' });

      expect(component.showPhoto()).toBe(true);
    });

    it('retombe sur l initiale sans photo', async () => {
      await mount({ name: 'Alice' });

      expect(component.showPhoto()).toBe(false);
    });

    it('retombe sur l initiale quand la photo echoue', async () => {
      await mount({ photo: 'alice.png' });

      component.failed.set(true);

      expect(component.showPhoto()).toBe(false);
    });

    it('retente avec une nouvelle photo', async () => {
      await mount({ photo: 'alice.png' });
      component.failed.set(true);

      fixture.componentRef.setInput('photo', 'bob.png');
      fixture.detectChanges();

      expect(component.failed()).toBe(false);
      expect(component.showPhoto()).toBe(true);
    });
  });

  describe('apparence', () => {
    it('applique la taille et la couleur demandees', async () => {
      await mount({ name: 'Alice', color: '#ff0000', size: 48 });

      const host = fixture.nativeElement as HTMLElement;
      expect(host.style.width).toBe('48px');
      expect(host.style.height).toBe('48px');
      expect(host.style.fontSize).toBe('24px');
      expect(host.style.backgroundColor).toBe('rgb(255, 0, 0)');
    });

    it('rend le fond transparent derriere une photo', async () => {
      await mount({ photo: 'alice.png' });

      expect((fixture.nativeElement as HTMLElement).style.backgroundColor).toBe(
        'transparent',
      );
    });

    it('pose l infobulle par defaut', async () => {
      await mount({ name: 'Alice' });

      expect((fixture.nativeElement as HTMLElement).getAttribute('title')).toBe(
        'Alice',
      );
    });

    it('retire l infobulle sur demande', async () => {
      await mount({ name: 'Alice', tooltip: false });

      expect(
        (fixture.nativeElement as HTMLElement).getAttribute('title'),
      ).toBeNull();
    });
  });

  it('should show an emoji instead of the initial', async () => {
    await mount({ name: 'Alice', emoji: '🦊' });

    expect(fixture.nativeElement.textContent.trim()).toBe('🦊');
  });
});
