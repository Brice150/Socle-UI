import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FileUploadComponent,
  formatFileSize,
  matchesAccept,
} from './file-upload.component';

function file(name: string, type: string, size = 10): File {
  return new File([new Uint8Array(size)], name, { type });
}

@Component({
  imports: [FileUploadComponent, ReactiveFormsModule],
  template: `<ui-file-upload
    accept="image/*,.pdf"
    [maxSize]="1024"
    [maxFiles]="2"
    [formControl]="control"
    (rejected)="refused = $event.length"
  />`,
})
class Host {
  control = new FormControl<File[]>([], { nonNullable: true });
  refused = 0;
}

describe('FileUploadComponent', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => vi.restoreAllMocks());

  function mount() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const upload = fixture.debugElement.children[0]
      .componentInstance as FileUploadComponent;
    return { fixture, upload, element: fixture.nativeElement as HTMLElement };
  }

  it('formate les tailles et lit le filtre accept', () => {
    expect(formatFileSize(12)).toBe('12 o');
    expect(formatFileSize(1536)).toBe('1,5 Ko');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5 Mo');
    expect(matchesAccept(file('a.png', 'image/png'), 'image/*')).toBe(true);
    expect(matchesAccept(file('a.PDF', ''), '.pdf')).toBe(true);
    expect(matchesAccept(file('a.txt', 'text/plain'), 'image/*,.pdf')).toBe(
      false,
    );
    expect(matchesAccept(file('a.txt', 'text/plain'), '')).toBe(true);
  });

  it('ajoute les fichiers deposes, avec vignette pour les images', () => {
    const { fixture, element } = mount();
    const zone = element.querySelector('button.zone')!;
    const drop = new Event('drop') as DragEvent;
    Object.defineProperty(drop, 'dataTransfer', {
      value: {
        files: [
          file('photo.png', 'image/png'),
          file('cv.pdf', 'application/pdf'),
        ],
      },
    });

    zone.dispatchEvent(drop);
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value.map((f) => f.name)).toEqual([
      'photo.png',
      'cv.pdf',
    ]);
    expect(element.querySelectorAll('img.thumb')).toHaveLength(1);
    expect(element.querySelectorAll('.thumb.is-icon')).toHaveLength(1);
    expect(element.querySelector('[aria-live]')?.textContent).toContain(
      '2 fichiers ajoutés',
    );
    expect((zone as HTMLButtonElement).disabled).toBe(true);
  });

  it('refuse type, taille et nombre en l annoncant', () => {
    const { fixture, upload, element } = mount();

    upload.add([
      file('note.txt', 'text/plain'),
      file('lourd.png', 'image/png', 4096),
      file('a.png', 'image/png'),
      file('b.png', 'image/png'),
      file('c.png', 'image/png'),
    ]);
    fixture.detectChanges();

    const reasons = upload.rejections().map((r) => r.reason);
    expect(reasons).toEqual(['type', 'size', 'count']);
    expect(fixture.componentInstance.refused).toBe(3);
    expect(fixture.componentInstance.control.value).toHaveLength(2);
    expect(element.querySelectorAll('.rejections li')).toHaveLength(3);
  });

  it('retire un fichier et libere son apercu', () => {
    const { fixture, upload, element } = mount();
    upload.add([file('a.png', 'image/png'), file('b.pdf', 'application/pdf')]);
    fixture.detectChanges();

    const remove = element.querySelector<HTMLButtonElement>(
      'button[aria-label="Retirer a.png"]',
    )!;
    remove.click();
    fixture.detectChanges();

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
    expect(fixture.componentInstance.control.value.map((f) => f.name)).toEqual([
      'b.pdf',
    ]);
  });

  it('remplace le fichier en mode simple', () => {
    TestBed.configureTestingModule({ imports: [FileUploadComponent] });
    const fixture = TestBed.createComponent(FileUploadComponent);
    fixture.componentRef.setInput('multiple', false);
    fixture.detectChanges();
    const onChange = vi.fn();
    fixture.componentInstance.registerOnChange(onChange);

    fixture.componentInstance.add([file('a.png', 'image/png')]);
    fixture.componentInstance.add([file('b.png', 'image/png')]);

    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: 'b.png' }),
    ]);
  });
});
