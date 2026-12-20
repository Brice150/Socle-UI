import {
  Directive,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
} from '@angular/core';

@Directive({
  selector: '[uiDragScroll]',
})
export class DragScrollDirective implements OnInit, OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  private isDown = false;
  private startX = 0;
  private scrollLeft = 0;
  private moved = false;

  ngOnInit(): void {
    this.el.nativeElement.addEventListener('click', this.onCaptureClick, true);
  }

  ngOnDestroy(): void {
    this.el.nativeElement.removeEventListener(
      'click',
      this.onCaptureClick,
      true,
    );
  }

  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent): void {
    const element = this.el.nativeElement;
    this.isDown = true;
    this.moved = false;
    this.startX = event.pageX - element.offsetLeft;
    this.scrollLeft = element.scrollLeft;
    element.classList.add('dragging');
  }

  @HostListener('mouseleave')
  @HostListener('mouseup')
  onMouseUp(): void {
    this.isDown = false;
    this.el.nativeElement.classList.remove('dragging');
  }

  @HostListener('dragstart', ['$event'])
  onDragStart(event: DragEvent): void {
    event.preventDefault();
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.isDown) return;
    event.preventDefault();
    const element = this.el.nativeElement;
    const x = event.pageX - element.offsetLeft;
    const walk = x - this.startX;
    if (Math.abs(walk) > 3) {
      this.moved = true;
    }
    element.scrollLeft = this.scrollLeft - walk;
  }

  private onCaptureClick = (event: MouseEvent): void => {
    if (this.moved) {
      event.stopPropagation();
      event.preventDefault();
      this.moved = false;
    }
  };
}
