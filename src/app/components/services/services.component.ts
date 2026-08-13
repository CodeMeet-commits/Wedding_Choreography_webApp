import {
  Component,
  AfterViewInit,
  ElementRef,
  ViewChild,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { AnimationService } from '../../core/services/animation.service';

interface ServiceCard {
  number: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="services section" id="services">
      <div class="container">
        <span class="text-eyebrow reveal-up" #eyebrow>WHAT WE DO</span>
        <h2 class="services__heading reveal-up" #heading>
          MORE THAN<br>CHOREOGRAPHY.
        </h2>

        <div class="services__grid">
          <div
            *ngFor="let card of cards; let i = index"
            class="service-card reveal-up"
            #serviceCard
            (mouseenter)="onCardEnter($event, i)"
            (mouseleave)="onCardLeave($event, i)"
            (mousemove)="onCardMove($event, i)"
          >
            <div class="service-card__inner">
              <span class="service-card__number">{{ card.number }}</span>
              <h3 class="service-card__title">{{ card.title }}</h3>
              <p class="service-card__description">{{ card.description }}</p>
              <div class="service-card__arrow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M7 17L17 7M17 7H7M17 7v10"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .services {
      background: var(--color-ivory);
    }

    .services__heading {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 4.5vw, 3.5rem);
      font-weight: 300;
      line-height: 1.15;
      color: var(--color-charcoal);
      margin: 1rem 0 clamp(3rem, 5vw, 5rem);
    }

    .services__grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;

      @media (max-width: 1024px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 600px) {
        grid-template-columns: 1fr;
      }
    }

    .service-card {
      perspective: 1000px;
      cursor: none;

      @media (max-width: 768px) {
        cursor: pointer;
      }
    }

    .service-card__inner {
      position: relative;
      padding: clamp(2rem, 3vw, 2.5rem);
      background: rgba(255, 255, 255, 0.5);
      border: 1px solid rgba(232, 222, 208, 0.6);
      transition: all 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);
      transform-style: preserve-3d;
      will-change: transform;

      &:hover {
        border-color: var(--color-champagne);
        background: rgba(255, 255, 255, 0.8);
        box-shadow: 0 20px 60px rgba(74, 23, 37, 0.06);
      }
    }

    .service-card__number {
      font-family: var(--font-serif);
      font-size: 3rem;
      font-weight: 300;
      color: rgba(201, 169, 110, 0.2);
      line-height: 1;
      display: block;
      margin-bottom: 1.5rem;
      transition: all 0.5s ease;

      .service-card:hover & {
        color: rgba(201, 169, 110, 0.4);
        transform: translateX(5px);
      }
    }

    .service-card__title {
      font-family: var(--font-serif);
      font-size: 1.35rem;
      font-weight: 400;
      color: var(--color-charcoal);
      margin-bottom: 0.75rem;
      letter-spacing: 0.01em;
    }

    .service-card__description {
      font-family: var(--font-sans);
      font-size: 0.9rem;
      line-height: 1.6;
      color: var(--color-warm-gray);
      font-style: italic;
    }

    .service-card__arrow {
      position: absolute;
      bottom: 1.5rem;
      right: 1.5rem;
      color: var(--color-champagne);
      opacity: 0;
      transform: translate(-10px, 10px);
      transition: all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1);

      .service-card:hover & {
        opacity: 1;
        transform: translate(0, 0);
      }
    }
  `],
})
export class ServicesComponent implements AfterViewInit {
  @ViewChild('eyebrow') eyebrow!: ElementRef;
  @ViewChild('heading') heading!: ElementRef;
  @ViewChildren('serviceCard') serviceCards!: QueryList<ElementRef>;

  cards: ServiceCard[] = [
    { number: '01', title: 'COUPLE CHOREOGRAPHY', description: '"Your story, your song, your first dance."' },
    { number: '02', title: 'SANGEET CHOREOGRAPHY', description: '"High-energy performances made for the big stage."' },
    { number: '03', title: 'FAMILY PERFORMANCE', description: '"Bring every generation onto the dance floor."' },
    { number: '04', title: 'BRIDESMAIDS', description: '"Fun, stylish and unforgettable."' },
    { number: '05', title: 'GROOM & FRIENDS', description: '"Big energy. Bigger memories."' },
    { number: '06', title: 'FULL WEDDING CHOREOGRAPHY', description: '"From the first rehearsal to the final performance."' },
  ];

  private tiltHandlers: Map<number, { onMouseMove: (e: MouseEvent) => void; onMouseLeave: () => void }> = new Map();

  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    // Reveal heading
    this.animationService.revealOnScroll(this.eyebrow.nativeElement, { type: 'fadeUp' });
    this.animationService.revealOnScroll(this.heading.nativeElement, { type: 'fadeUp', delay: 0.1 });

    // Reveal cards with stagger
    const cards = this.serviceCards.map(c => c.nativeElement);
    this.animationService.revealOnScroll(cards, {
      type: 'fadeUp',
      stagger: 0.1,
      duration: 0.8,
    });

    // Setup tilt effects
    this.serviceCards.forEach((card, i) => {
      const handlers = this.animationService.tiltEffect(card.nativeElement.querySelector('.service-card__inner'), {
        maxTilt: 5,
        perspective: 1000,
        scale: 1.01,
      });
      this.tiltHandlers.set(i, handlers);
    });
  }

  onCardEnter(event: MouseEvent, index: number): void {}

  onCardLeave(event: MouseEvent, index: number): void {
    this.tiltHandlers.get(index)?.onMouseLeave();
  }

  onCardMove(event: MouseEvent, index: number): void {
    this.tiltHandlers.get(index)?.onMouseMove(event);
  }
}
