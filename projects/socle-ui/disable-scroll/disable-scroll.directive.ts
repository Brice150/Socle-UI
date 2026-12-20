import { Directive, ElementRef, HostListener, inject } from '@angular/core';

@Directive({
  selector: '[uiDisableScroll]',
})
export class DisableScrollDirective {
  private el = inject(ElementRef);

  @HostListener('wheel', ['$event'])
  onWheel(event: WheelEvent): void {
    if (this.el.nativeElement.type === 'number') {
      event.preventDefault();
    }
  }
}
