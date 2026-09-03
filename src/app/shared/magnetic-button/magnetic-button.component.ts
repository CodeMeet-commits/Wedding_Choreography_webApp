import { Component, ElementRef, Input, Output, EventEmitter, AfterViewInit, OnDestroy, ViewChild, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimationService } from '../../core/services/animation.service';

@Component({
  selector: 'app-magnetic-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      #buttonEl
      class="magnetic-button"
      [class]="variant"
      [attr.aria-label]="ariaLabel"
      (mouseenter)="onMouseEnter()"
      (mouseleave)="onMouseLeave()"
      (mousemove)="onMouseMove($event)"
      (click)="onClick($event)"
    >
      <span class="magnetic-button__content" #contentEl>
        <ng-content></ng-content>
      </span>
    </button>
  `,
  styles: [`
    .magnetic-button {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 1rem 2.5rem;
      font-family: var(--font-sans);
      font-size: 0.8rem;
      font-weight: 500;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      border: none;
      cursor: none;
      overflow: hidden;
      transition: box-shadow 0.4s ease;

      @media (max-width: 768px) {
        cursor: pointer;
        padding: 0.875rem 2rem;
      }

      &.primary {
        background: var(--color-burgundy);
        color: var(--color-ivory);
        border-radius: 0;

        &:hover {
          box-shadow: 0 8px 30px rgba(74, 23, 37, 0.3);
        }

        &::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: var(--color-burgundy-light);
          transition: left 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);
          z-index: 0;
        }

        &:hover::after {
          left: 0;
        }
      }

      &.secondary {
        background: transparent;
        color: var(--color-burgundy);
        border: 1px solid var(--color-champagne);
        border-radius: 0;

        &:hover {
          background: rgba(201, 169, 110, 0.08);
          border-color: var(--color-champagne-dark);
        }
      }

      &.champagne {
        background: var(--color-champagne);
        color: var(--color-burgundy-dark);
        border-radius: 0;

        &:hover {
          background: var(--color-champagne-dark);
          box-shadow: 0 8px 30px rgba(201, 169, 110, 0.3);
        }
      }

      &.ivory {
        background: var(--color-ivory);
        color: var(--color-burgundy);
        border-radius: 0;

        &:hover {
          background: #fff;
          box-shadow: 0 8px 30px rgba(247, 243, 236, 0.3);
        }
      }
    }

    .magnetic-button__content {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
  `],
})
export class MagneticButtonComponent implements AfterViewInit, OnDestroy {
  @Input() variant: 'primary' | 'secondary' | 'champagne' | 'ivory' = 'primary';
  @Input() ariaLabel = '';
  @Input() strength = 0.3;
  @Output() buttonClick = new EventEmitter<MouseEvent>();

  @ViewChild('buttonEl') buttonEl!: ElementRef<HTMLButtonElement>;
  @ViewChild('contentEl') contentEl!: ElementRef<HTMLSpanElement>;

  private magneticHandlers: { onMouseMove: (e: MouseEvent) => void; onMouseLeave: () => void } | null = null;

  constructor(
    private animationService: AnimationService,
    private ngZone: NgZone
  ) {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.magneticHandlers = this.animationService.magneticEffect(
        this.buttonEl.nativeElement,
        { strength: this.strength }
      );
    });
  }

  onMouseEnter(): void {}

  onMouseLeave(): void {
    this.magneticHandlers?.onMouseLeave();
  }

  onMouseMove(event: MouseEvent): void {
    this.magneticHandlers?.onMouseMove(event);
  }

  onClick(event: MouseEvent): void {
    this.buttonClick.emit(event);
  }

  ngOnDestroy(): void {
    this.magneticHandlers = null;
  }
}
