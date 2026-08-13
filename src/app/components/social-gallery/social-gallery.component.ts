import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimationService } from '../../core/services/animation.service';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-social-gallery',
  standalone: true,
  imports: [CommonModule, ImageFallbackDirective],
  template: `
    <section class="social section">
      <div class="container">
        <span class="text-eyebrow reveal-up">FOLLOW US</span>
        <h2 class="social__heading reveal-up">
          FROM THE DANCE FLOOR<br>TO YOUR FEED.
        </h2>

        <div class="social__mosaic" #mosaic>
          <div
            *ngFor="let img of images; let i = index"
            class="social__item"
            [ngClass]="'item-' + (i + 1)"
          >
            <img
              [src]="img"
              appImageFallback
              [alt]="'Wedding choreography moment ' + (i + 1)"
              loading="lazy"
            />
          </div>
        </div>

        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          class="social__cta reveal-up"
          aria-label="Follow us on Instagram"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="2" y="2" width="20" height="20" rx="5"/>
            <circle cx="12" cy="12" r="5"/>
            <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/>
          </svg>
          FOLLOW THE JOURNEY
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </a>
      </div>
    </section>
  `,
  styles: [`
    .social {
      background: var(--color-ivory);
    }

    .social__heading {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 4.5vw, 3.5rem);
      font-weight: 300;
      line-height: 1.15;
      color: var(--color-charcoal);
      margin: 1rem 0 3rem;
    }

    .social__mosaic {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      grid-template-rows: repeat(2, 200px);
      gap: 0.75rem;

      @media (max-width: 768px) {
        grid-template-columns: repeat(2, 1fr);
        grid-template-rows: repeat(4, 180px);
      }

      @media (max-width: 480px) {
        grid-template-columns: repeat(2, 1fr);
        grid-template-rows: repeat(4, 150px);
      }
    }

    .social__item {
      overflow: hidden;
      cursor: none;

      @media (max-width: 768px) {
        cursor: pointer;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s cubic-bezier(0.25, 0.1, 0.25, 1);
      }

      &:hover img {
        transform: scale(1.08);
      }
    }

    .item-1 {
      grid-row: span 2;

      @media (max-width: 768px) {
        grid-row: span 1;
      }
    }

    .item-5 {
      grid-column: span 2;

      @media (max-width: 768px) {
        grid-column: span 1;
      }
    }

    .social__cta {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      font-family: var(--font-sans);
      font-size: 0.8rem;
      font-weight: 500;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--color-charcoal);
      margin-top: 2.5rem;
      padding: 0.75rem 0;
      border-bottom: 1px solid var(--color-champagne);
      transition: all 0.3s ease;

      &:hover {
        color: var(--color-burgundy);
        border-color: var(--color-burgundy);
        gap: 1rem;
      }
    }
  `],
})
export class SocialGalleryComponent implements AfterViewInit {
  @ViewChild('mosaic') mosaic!: ElementRef;

  images = WEDDING_IMAGES.social;

  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    const items = this.mosaic.nativeElement.querySelectorAll('.social__item');
    this.animationService.revealOnScroll(
      Array.from(items) as HTMLElement[],
      { type: 'scale', stagger: 0.08, duration: 0.6, start: 'top 85%' }
    );
  }
}
