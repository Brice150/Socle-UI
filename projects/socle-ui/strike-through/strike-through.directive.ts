import {
  Directive,
  ElementRef,
  OnChanges,
  Renderer2,
  inject,
  input,
} from '@angular/core';

@Directive({
  selector: '[uiStrikeThrough]',
})
export class StrikeThroughDirective implements OnChanges {
  readonly uiStrikeThrough = input(false);
  readonly strikeColor = input('currentColor');
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);

  ngOnChanges(): void {
    if (this.uiStrikeThrough()) {
      this.renderer.setStyle(
        this.el.nativeElement,
        'text-decoration',
        'line-through',
      );
      this.renderer.setStyle(
        this.el.nativeElement,
        'text-decoration-color',
        this.strikeColor(),
      );
      this.renderer.setStyle(
        this.el.nativeElement,
        'text-decoration-thickness',
        'var(--strike-thickness)',
      );
    } else {
      this.renderer.removeStyle(this.el.nativeElement, 'text-decoration');
      this.renderer.removeStyle(this.el.nativeElement, 'text-decoration-color');
      this.renderer.removeStyle(
        this.el.nativeElement,
        'text-decoration-thickness',
      );
    }
  }
}
