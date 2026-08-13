import { Component, AfterViewInit, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimationService } from '../../core/services/animation.service';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

interface Testimonial {
  quote: string;
  name: string;
  location: string;
  image: string;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule, ImageFallbackDirective],
  template: `
    <section class="testimonials section">
      <div class="container">
        <span class="text-eyebrow reveal-up">TESTIMONIALS</span>
        <h2 class="testimonials__heading reveal-up">
          THE MOMENTS THEY'LL<br>NEVER FORGET.
        </h2>

        <div class="testimonials__grid">
          <div
            *ngFor="let t of testimonials; let i = index"
            class="testimonial-card reveal-up"
            #testimonialCard
            (mousemove)="onCardMove($event, i)"
            (mouseleave)="onCardLeave(i)"
          >
            <div class="testimonial-card__inner">
              <div class="testimonial-card__quote">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" class="quote-icon">
                  <path d="M10 11H6C6 6 8 4 11 3L10 1C5 2 3 6 3 11V19H10V11ZM21 11H17C17 6 19 4 22 3L21 1C16 2 14 6 14 11V19H21V11Z" fill="currentColor"/>
                </svg>
                <p>{{ t.quote }}</p>
              </div>
              <div class="testimonial-card__author">
                <img
                  [src]="t.image"
                  appImageFallback
                  [alt]="t.name"
                  class="testimonial-card__avatar"
                  loading="lazy"
                />
                <div>
                  <h4 class="testimonial-card__name">{{ t.name }}</h4>
                  <span class="testimonial-card__location">{{ t.location }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .testimonials {
      background: var(--color-beige);
    }

    .testimonials__heading {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 4.5vw, 3.5rem);
      font-weight: 300;
      line-height: 1.15;
      color: var(--color-charcoal);
      margin: 1rem 0 clamp(3rem, 5vw, 5rem);
    }

    .testimonials__grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;

      @media (max-width: 1024px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 600px) {
        grid-template-columns: 1fr;
      }
    }

    .testimonial-card {
      perspective: 1000px;
    }

    .testimonial-card__inner {
      background: rgba(247, 243, 236, 0.8);
      backdrop-filter: blur(6px);
      padding: clamp(1.5rem, 3vw, 2.5rem);
      border: 1px solid rgba(232, 222, 208, 0.5);
      transition: all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1);
      transform-style: preserve-3d;
      will-change: transform;

      &:hover {
        box-shadow: 0 15px 40px rgba(74, 23, 37, 0.06);
        border-color: rgba(201, 169, 110, 0.3);
      }
    }

    .testimonial-card__quote {
      position: relative;
      margin-bottom: 1.5rem;

      .quote-icon {
        color: rgba(201, 169, 110, 0.25);
        margin-bottom: 0.75rem;
      }

      p {
        font-family: var(--font-serif);
        font-size: 1.1rem;
        font-style: italic;
        line-height: 1.6;
        color: var(--color-charcoal);
      }
    }

    .testimonial-card__author {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding-top: 1.25rem;
      border-top: 1px solid rgba(232, 222, 208, 0.5);
    }

    .testimonial-card__avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid rgba(201, 169, 110, 0.3);
    }

    .testimonial-card__name {
      font-family: var(--font-sans);
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--color-charcoal);
      letter-spacing: 0.03em;
    }

    .testimonial-card__location {
      font-family: var(--font-sans);
      font-size: 0.75rem;
      color: var(--color-warm-gray);
      letter-spacing: 0.05em;
    }
  `],
})
export class TestimonialsComponent implements AfterViewInit {
  @ViewChildren('testimonialCard') testimonialCards!: QueryList<ElementRef>;

  testimonials: Testimonial[] = [
    {
      quote: "It wasn't just a performance. It became one of our favorite memories from the wedding. Our families still talk about it.",
      name: 'Priya & Arjun Mehta',
      location: 'Udaipur, Rajasthan',
      image: WEDDING_IMAGES.testimonials[0],
    },
    {
      quote: "We had never danced before — and yet on that night, it felt like we had rehearsed our whole lives. That's the magic they create.",
      name: 'Sneha & Vikram Shah',
      location: 'Mumbai, Maharashtra',
      image: WEDDING_IMAGES.testimonials[1],
    },
    {
      quote: "The sangeet night was absolutely incredible. Every family member, from my grandmother to my little nephew, was on that stage.",
      name: 'Ananya & Rohan Kapoor',
      location: 'Delhi',
      image: WEDDING_IMAGES.testimonials[2],
    },
  ];

  private tiltHandlers: Map<number, { onMouseMove: (e: MouseEvent) => void; onMouseLeave: () => void }> = new Map();

  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    const cards = this.testimonialCards.map(c => c.nativeElement);
    this.animationService.revealOnScroll(cards, {
      type: 'fadeUp',
      stagger: 0.15,
      duration: 0.8,
    });

    // Setup tilt
    this.testimonialCards.forEach((card, i) => {
      const inner = card.nativeElement.querySelector('.testimonial-card__inner');
      if (inner) {
        const handlers = this.animationService.tiltEffect(inner, {
          maxTilt: 6,
          perspective: 1200,
          scale: 1.01,
        });
        this.tiltHandlers.set(i, handlers);
      }
    });
  }

  onCardMove(event: MouseEvent, index: number): void {
    this.tiltHandlers.get(index)?.onMouseMove(event);
  }

  onCardLeave(index: number): void {
    this.tiltHandlers.get(index)?.onMouseLeave();
  }
}
