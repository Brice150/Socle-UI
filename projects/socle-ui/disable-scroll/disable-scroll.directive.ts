import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  host: {
    '(wheel)': 'onWheel($event)',
  },
  selector: '[uiDisableScroll]',
})
export class DisableScrollDirective {
  private el = inject(ElementRef);

  onWheel(event: WheelEvent): void {
    if (this.el.nativeElement.type === 'number') {
      event.preventDefault();
    }
  }
}
