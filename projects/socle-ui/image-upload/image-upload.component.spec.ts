import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { ImageUploadComponent } from './image-upload.component';

describe('ImageUploadComponent', () => {
  let component: ImageUploadComponent;
  let fixture: ComponentFixture<ImageUploadComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(ImageUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the drop area while empty', () => {
    expect(fixture.nativeElement.querySelector('.image-upload')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.filled')).toBeFalsy();
  });

  it('should emit the dropped file', () => {
    const selected = vi.fn();
    component.fileSelected.subscribe(selected);
    const file = new File(['x'], 'photo.png', { type: 'image/png' });
    const event = new Event('drop') as DragEvent;
    Object.defineProperty(event, 'dataTransfer', { value: { files: [file] } });

    component.handleDrop(event);

    expect(selected).toHaveBeenCalledWith(file);
    expect(component.dragging()).toBe(false);
  });

  it('should ignore a drop without file', () => {
    const selected = vi.fn();
    component.fileSelected.subscribe(selected);
    const event = new Event('drop') as DragEvent;
    Object.defineProperty(event, 'dataTransfer', { value: { files: [] } });

    component.handleDrop(event);

    expect(selected).not.toHaveBeenCalled();
  });

  it('should show the preview and allow removing it', () => {
    const removed = vi.fn();
    component.removed.subscribe(removed);
    fixture.componentRef.setInput('preview', 'data:image/png;base64,AA');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.thumb')).toBeTruthy();

    fixture.nativeElement.querySelector('.filled button').click();
    fixture.detectChanges();

    expect(component.preview()).toBe('');
    expect(removed).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.image-upload')).toBeTruthy();
  });
});
