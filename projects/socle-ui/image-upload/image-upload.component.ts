import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
  output,
  signal,
} from '@angular/core';

let nextImageUploadId = 0;

@Component({
  selector: 'ui-image-upload',
  imports: [],
  templateUrl: './image-upload.component.html',
  styleUrl: './image-upload.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageUploadComponent {
  readonly label = input('Glissez une image ou cliquez pour choisir');
  readonly hint = input('JPG ou PNG, 5 Mo maximum');
  readonly accept = input('image/*');
  readonly preview = model<string>('');
  readonly fileSelected = output<File>();
  readonly removed = output<void>();

  readonly fieldId = `ui-image-upload-${nextImageUploadId++}`;
  readonly dragging = signal(false);

  handleDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  handleDragLeave(): void {
    this.dragging.set(false);
  }

  handleDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.take(event.dataTransfer?.files?.[0]);
  }

  handleChange(event: Event): void {
    this.take((event.target as HTMLInputElement).files?.[0]);
  }

  remove(): void {
    this.preview.set('');
    this.removed.emit();
  }

  private take(file: File | undefined): void {
    if (!file) {
      return;
    }

    this.fileSelected.emit(file);
  }
}
