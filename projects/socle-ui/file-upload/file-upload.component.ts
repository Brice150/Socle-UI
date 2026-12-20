import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type FileRejectionReason = 'type' | 'size' | 'count';

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
  message: string;
}

interface FileEntry {
  file: File;
  /** URL d'aperçu (images seulement), libérée au retrait. */
  preview: string | null;
}

let nextFileUploadId = 0;

/** « 1,4 Mo », « 820 Ko », « 12 o ». */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} o`;
  }
  const units = ['Ko', 'Mo', 'Go'];
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  const digits = size < 10 ? 1 : 0;
  return `${size.toLocaleString('fr-FR', { maximumFractionDigits: digits })} ${units[unit]}`;
}

/**
 * Vérifie un fichier contre un filtre `accept` au format HTML : extensions
 * (« .pdf »), types exacts (« application/pdf ») ou familles (« image/* »).
 */
export function matchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) {
    return true;
  }
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) {
      return name.endsWith(rule);
    }
    if (rule.endsWith('/*')) {
      return type.startsWith(rule.slice(0, -1));
    }
    return type === rule;
  });
}

/**
 * Envoi de fichiers par glisser-déposer ou sélection, avec liste des
 * fichiers retenus, vignettes pour les images et limites de type, de taille
 * et de nombre. La valeur du formulaire est un `File[]`.
 *
 * Accessibilité : la zone est un vrai bouton relié au champ `file` (clavier
 * et lecteurs d'écran), les refus et ajouts sont annoncés dans une région
 * `aria-live`, chaque fichier a un bouton « Retirer <nom> ».
 *
 * Pour une seule image avec recadrage côté application, `ui-dropzone` reste
 * plus simple.
 */
@Component({
  selector: 'ui-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent implements ControlValueAccessor {
  readonly label = input('Ajouter des fichiers');
  readonly hint = input<string>();
  /** Filtre au format de l'attribut HTML `accept` (« image/*,.pdf »). */
  readonly accept = input('');
  readonly multiple = input(true);
  /** Taille maximale par fichier, en octets. */
  readonly maxSize = input<number | null>(null);
  readonly maxFiles = input<number | null>(null);
  /** Affiche une vignette pour les images. */
  readonly previews = input(true);
  /** Présentation des fichiers : liste ou grille de vignettes. */
  readonly layout = input<'list' | 'grid'>('list');
  readonly error = input<string>();

  readonly rejected = output<FileRejection[]>();

  readonly fieldId = `ui-file-upload-${nextFileUploadId++}`;
  readonly entries = signal<FileEntry[]>([]);
  readonly dragging = signal(false);
  readonly disabled = signal(false);
  readonly announcement = signal('');
  readonly rejections = signal<FileRejection[]>([]);

  readonly full = computed(() => {
    // En mode simple, un nouveau fichier remplace l'actuel : jamais plein.
    const max = this.maxFiles();
    return this.multiple() && max !== null && this.entries().length >= max;
  });

  readonly constraints = computed(() => {
    const parts: string[] = [];
    if (this.maxSize()) {
      parts.push(`${formatFileSize(this.maxSize()!)} maximum par fichier`);
    }
    const max = this.effectiveMax();
    if (max !== null && max > 1) {
      parts.push(`${max} fichiers au plus`);
    }
    return parts.join(', ');
  });

  readonly formatSize = formatFileSize;

  private dragDepth = 0;
  private onChange: (files: File[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.revokeAll(this.entries()));
  }

  describedBy(): string {
    return [`${this.fieldId}-hint`, this.error() ? `${this.fieldId}-error` : '']
      .filter(Boolean)
      .join(' ');
  }

  writeValue(files: File[] | null): void {
    this.revokeAll(this.entries());
    this.entries.set((files ?? []).map((file) => this.entry(file)));
  }

  registerOnChange(fn: (files: File[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  handleDragEnter(event: DragEvent): void {
    event.preventDefault();
    if (this.disabled()) {
      return;
    }
    this.dragDepth++;
    this.dragging.set(true);
  }

  handleDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = this.disabled() ? 'none' : 'copy';
    }
  }

  handleDragLeave(): void {
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (!this.dragDepth) {
      this.dragging.set(false);
    }
  }

  handleDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragDepth = 0;
    this.dragging.set(false);
    if (!this.disabled()) {
      this.add(Array.from(event.dataTransfer?.files ?? []));
    }
  }

  handleChange(event: Event): void {
    const field = event.target as HTMLInputElement;
    this.add(Array.from(field.files ?? []));
    // Permet de choisir à nouveau le même fichier après l'avoir retiré.
    field.value = '';
    this.onTouched();
  }

  /** Ajoute des fichiers en appliquant les limites ; renvoie ceux retenus. */
  add(files: File[]): File[] {
    const accepted: FileEntry[] = [];
    const refused: FileRejection[] = [];
    const max = this.effectiveMax();
    const single = !this.multiple();
    const current = single ? [] : this.entries();

    for (const file of files) {
      if (this.accept() && !matchesAccept(file, this.accept())) {
        refused.push({
          file,
          reason: 'type',
          message: `${file.name} : format non accepté.`,
        });
      } else if (this.maxSize() !== null && file.size > this.maxSize()!) {
        refused.push({
          file,
          reason: 'size',
          message: `${file.name} : dépasse ${formatFileSize(this.maxSize()!)}.`,
        });
      } else if (max !== null && current.length + accepted.length >= max) {
        refused.push({
          file,
          reason: 'count',
          message: `${file.name} : ${max} fichier${max > 1 ? 's' : ''} au plus.`,
        });
      } else {
        accepted.push(this.entry(file));
      }
    }

    if (accepted.length) {
      if (single) {
        this.revokeAll(this.entries());
      }
      this.entries.set([...current, ...accepted]);
      this.emit();
    }
    this.rejections.set(refused);
    if (refused.length) {
      this.rejected.emit(refused);
    }
    this.announce(accepted.length, refused);
    return accepted.map((entry) => entry.file);
  }

  remove(index: number): void {
    const entry = this.entries()[index];
    if (!entry) {
      return;
    }
    this.revokeAll([entry]);
    this.entries.update((entries) => entries.filter((_, i) => i !== index));
    this.rejections.set([]);
    this.announcement.set(`${entry.file.name} retiré.`);
    this.emit();
  }

  clear(): void {
    this.revokeAll(this.entries());
    this.entries.set([]);
    this.rejections.set([]);
    this.announcement.set('Tous les fichiers ont été retirés.');
    this.emit();
  }

  private effectiveMax(): number | null {
    return this.multiple() ? this.maxFiles() : 1;
  }

  private entry(file: File): FileEntry {
    const image = this.previews() && file.type.startsWith('image/');
    return {
      file,
      preview:
        image && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(file)
          : null,
    };
  }

  private revokeAll(entries: FileEntry[]): void {
    for (const entry of entries) {
      if (entry.preview && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(entry.preview);
      }
    }
  }

  private emit(): void {
    this.onChange(this.entries().map((entry) => entry.file));
  }

  private announce(added: number, refused: FileRejection[]): void {
    const parts: string[] = [];
    if (added) {
      parts.push(
        added > 1 ? `${added} fichiers ajoutés.` : '1 fichier ajouté.',
      );
    }
    parts.push(...refused.map((rejection) => rejection.message));
    this.announcement.set(parts.join(' '));
  }
}
