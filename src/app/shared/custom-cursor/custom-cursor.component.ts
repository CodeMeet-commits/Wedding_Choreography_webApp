import { Component, OnInit, OnDestroy, HostListener, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ResponsiveService } from '../../core/services/responsive.service';

@Component({
  selector: 'app-custom-cursor',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="custom-cursor"
      [class.hidden]="isTouch"
      #cursor
    >
      <div class="cursor-dot" #cursorDot></div>
      <div class="cursor-circle" #cursorCircle>
        <span class="cursor-text" #cursorText></span>
      </div>
    </div>
  `,
  styles: [`
    .custom-cursor {
      pointer-events: none;
      position: fixed;
      top: 0;
      left: 0;
      z-index: 10000;
      mix-blend-mode: difference;

      &.hidden {
        display: none;
      }
    }

    .cursor-dot {
      position: fixed;
      width: 6px;
      height: 6px;
      background: #C9A96E;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      transition: width 0.3s, height 0.3s, background 0.3s;
      z-index: 10001;
    }

    .cursor-circle {
      position: fixed;
      width: 40px;
      height: 40px;
      border: 1px solid rgba(201, 169, 110, 0.4);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
    }

    .cursor-text {
      font-family: var(--font-sans);
      font-size: 0.6rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #C9A96E;
      opacity: 0;
      transition: opacity 0.3s;
    }
  `],
})
export class CustomCursorComponent implements OnInit, OnDestroy {
  isTouch = false;
  private cursorDot!: HTMLElement;
  private cursorCircle!: HTMLElement;
  private cursorText!: HTMLElement;
  private mouseX = 0;
  private mouseY = 0;
  private rafId: number | null = null;

  constructor(
    private ngZone: NgZone,
    private responsiveService: ResponsiveService
  ) {}

  ngOnInit(): void {
    this.isTouch = this.responsiveService.current.isTouch || this.responsiveService.current.isMobile;

    if (this.isTouch) return;

    setTimeout(() => {
      this.cursorDot = document.querySelector('.cursor-dot') as HTMLElement;
      this.cursorCircle = document.querySelector('.cursor-circle') as HTMLElement;
      this.cursorText = document.querySelector('.cursor-text') as HTMLElement;

      this.setupHoverListeners();
      this.startAnimation();
    });
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
  }

  private startAnimation(): void {
    this.ngZone.runOutsideAngular(() => {
      const animate = () => {
        this.rafId = requestAnimationFrame(animate);

        if (this.cursorDot) {
          this.cursorDot.style.left = `${this.mouseX}px`;
          this.cursorDot.style.top = `${this.mouseY}px`;
        }

        if (this.cursorCircle) {
          gsap.to(this.cursorCircle, {
            left: this.mouseX,
            top: this.mouseY,
            duration: 0.5,
            ease: 'power2.out',
          });
        }
      };
      animate();
    });
  }

  private setupHoverListeners(): void {
    // Images
    document.querySelectorAll('img, [data-cursor="image"]').forEach(el => {
      el.addEventListener('mouseenter', () => this.expandCursor());
      el.addEventListener('mouseleave', () => this.resetCursor());
    });

    // Videos / play triggers
    document.querySelectorAll('video, [data-cursor="video"]').forEach(el => {
      el.addEventListener('mouseenter', () => this.showText('PLAY'));
      el.addEventListener('mouseleave', () => this.resetCursor());
    });

    // Buttons and links
    document.querySelectorAll('a, button, [data-cursor="pointer"]').forEach(el => {
      el.addEventListener('mouseenter', () => this.enlargeCursor());
      el.addEventListener('mouseleave', () => this.resetCursor());
    });
  }

  refreshListeners(): void {
    if (!this.isTouch) {
      this.setupHoverListeners();
    }
  }

  private expandCursor(): void {
    gsap.to(this.cursorCircle, {
      width: 80,
      height: 80,
      borderColor: 'rgba(201, 169, 110, 0.6)',
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(this.cursorDot, { scale: 0, duration: 0.3 });
  }

  private showText(text: string): void {
    if (this.cursorText) {
      this.cursorText.textContent = text;
      gsap.to(this.cursorText, { opacity: 1, duration: 0.3 });
    }
    gsap.to(this.cursorCircle, {
      width: 80,
      height: 80,
      borderColor: 'rgba(201, 169, 110, 0.8)',
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(this.cursorDot, { scale: 0, duration: 0.3 });
  }

  private enlargeCursor(): void {
    gsap.to(this.cursorCircle, {
      width: 55,
      height: 55,
      borderColor: 'rgba(201, 169, 110, 0.6)',
      duration: 0.3,
      ease: 'power2.out',
    });
  }

  private resetCursor(): void {
    gsap.to(this.cursorCircle, {
      width: 40,
      height: 40,
      borderColor: 'rgba(201, 169, 110, 0.4)',
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(this.cursorDot, { scale: 1, duration: 0.3 });
    if (this.cursorText) {
      gsap.to(this.cursorText, { opacity: 0, duration: 0.2 });
    }
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }
}
