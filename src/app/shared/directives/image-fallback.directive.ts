import { Directive, ElementRef, HostListener, Input } from '@angular/core';
import { WEDDING_IMAGES } from '../../core/config/image.config';

@Directive({
  selector: 'img[appImageFallback]',
  standalone: true,
})
export class ImageFallbackDirective {
  @Input() appImageFallback: string = WEDDING_IMAGES.fallback;
  private hasFailed = false;

  constructor(private el: ElementRef<HTMLImageElement>) {}

  @HostListener('error')
  onError(): void {
    if (!this.hasFailed) {
      this.hasFailed = true;
      this.el.nativeElement.src = this.appImageFallback || WEDDING_IMAGES.fallback;
    }
  }
}
