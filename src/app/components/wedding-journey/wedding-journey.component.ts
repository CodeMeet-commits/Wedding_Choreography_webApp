import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimationService } from '../../core/services/animation.service';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

gsap.registerPlugin(ScrollTrigger);

interface JourneyStage {
  number: string;
  title: string;
  description: string;
  image: string;
}

@Component({
  selector: 'app-wedding-journey',
  standalone: true,
  imports: [CommonModule, ImageFallbackDirective],
  template: `
    <section class="journey section" id="journey">
      <div class="container">
        <span class="text-eyebrow reveal-up">THE JOURNEY</span>
        <h2 class="journey__heading reveal-up">
          FROM FIRST STEP<br>TO FINAL APPLAUSE.
        </h2>
      </div>

      <div class="journey__wrapper" #journeyWrapper>
        <div class="journey__track" #journeyTrack>
          <!-- Progress Line -->
          <div class="journey__progress-line">
            <div class="journey__progress-fill" #progressFill></div>
          </div>

          <div
            *ngFor="let stage of stages; let i = index"
            class="journey__stage"
          >
            <div class="journey__stage-content">
              <span class="journey__stage-number">{{ stage.number }}</span>
              <h3 class="journey__stage-title">{{ stage.title }}</h3>
              <p class="journey__stage-description">{{ stage.description }}</p>
            </div>
            <div class="journey__stage-image">
              <img
                [src]="stage.image"
                appImageFallback
                [alt]="stage.title"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .journey {
      background: var(--color-beige);
      overflow: hidden;
      padding-bottom: 0;
    }

    .journey__heading {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 4.5vw, 3.5rem);
      font-weight: 300;
      line-height: 1.15;
      color: var(--color-charcoal);
      margin: 1rem 0 3rem;
    }

    .journey__wrapper {
      overflow: hidden;
      padding: 2rem 0 4rem;
    }

    .journey__track {
      display: flex;
      gap: 0;
      position: relative;
      padding: 0 clamp(1.5rem, 4vw, 4rem);
    }

    .journey__progress-line {
      position: absolute;
      top: 50%;
      left: 0;
      width: 100%;
      height: 1px;
      background: rgba(201, 169, 110, 0.2);
      transform: translateY(-50%);
      z-index: 0;
    }

    .journey__progress-fill {
      height: 100%;
      width: 0%;
      background: var(--color-champagne);
      transition: width 0.1s linear;
    }

    .journey__stage {
      flex: 0 0 80vw;
      max-width: 500px;
      padding: 0 2rem;
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 2rem;

      @media (min-width: 1024px) {
        flex: 0 0 50vw;
        max-width: 600px;
        padding: 0 3rem;
      }
    }

    .journey__stage-content {
      background: rgba(247, 243, 236, 0.9);
      backdrop-filter: blur(8px);
      padding: 2rem;
      border: 1px solid rgba(201, 169, 110, 0.15);
    }

    .journey__stage-number {
      font-family: var(--font-serif);
      font-size: 3.5rem;
      font-weight: 300;
      color: rgba(201, 169, 110, 0.25);
      line-height: 1;
      display: block;
      margin-bottom: 1rem;
    }

    .journey__stage-title {
      font-family: var(--font-serif);
      font-size: 1.5rem;
      font-weight: 400;
      color: var(--color-charcoal);
      margin-bottom: 0.75rem;
      letter-spacing: 0.02em;
    }

    .journey__stage-description {
      font-family: var(--font-sans);
      font-size: 0.95rem;
      line-height: 1.6;
      color: var(--color-warm-gray);
    }

    .journey__stage-image {
      overflow: hidden;

      img {
        width: 100%;
        height: 250px;
        object-fit: cover;
        display: block;
        transition: transform 0.6s ease;

        &:hover {
          transform: scale(1.05);
        }
      }
    }
  `],
})
export class WeddingJourneyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('journeyWrapper') journeyWrapper!: ElementRef;
  @ViewChild('journeyTrack') journeyTrack!: ElementRef;
  @ViewChild('progressFill') progressFill!: ElementRef;

  stages: JourneyStage[] = [
    {
      number: '01',
      title: 'TELL US YOUR STORY',
      description: 'We begin with your story — your journey, your music, and the emotions you want to share with everyone you love.',
      image: WEDDING_IMAGES.journey[0],
    },
    {
      number: '02',
      title: 'FIND YOUR RHYTHM',
      description: 'Together, we discover the songs and movements that feel right for you — whether it\'s a waltz, a Bollywood medley, or something entirely your own.',
      image: WEDDING_IMAGES.journey[1],
    },
    {
      number: '03',
      title: 'CREATE THE MAGIC',
      description: 'Our choreographers craft every step, every transition, every moment — designed around your comfort and your vision.',
      image: WEDDING_IMAGES.journey[2],
    },
    {
      number: '04',
      title: 'OWN THE STAGE',
      description: 'When the music plays, you\'re ready. Every beat, every smile, every step — it all comes together in a performance that becomes a memory.',
      image: WEDDING_IMAGES.journey[3],
    },
  ];

  private scrollTriggerInstance: ScrollTrigger | null = null;

  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    this.setupHorizontalScroll();

    // Reveal heading
    const heading = document.querySelector('.journey__heading');
    if (heading) {
      this.animationService.revealOnScroll(heading as HTMLElement, { type: 'fadeUp' });
    }
  }

  private setupHorizontalScroll(): void {
    const wrapper = this.journeyWrapper.nativeElement;
    const track = this.journeyTrack.nativeElement;

    const totalWidth = track.scrollWidth - window.innerWidth;

    gsap.to(track, {
      x: -totalWidth,
      ease: 'none',
      scrollTrigger: {
        trigger: wrapper,
        start: 'top 20%',
        end: `+=${totalWidth}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        onUpdate: (self) => {
          // Update progress line
          if (this.progressFill?.nativeElement) {
            this.progressFill.nativeElement.style.width = `${self.progress * 100}%`;
          }
        },
      },
    });
  }

  ngOnDestroy(): void {
    this.scrollTriggerInstance?.kill();
  }
}
