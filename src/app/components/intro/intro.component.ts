import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnimationService } from '../../core/services/animation.service';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-intro',
  standalone: true,
  imports: [CommonModule, ImageFallbackDirective],
  template: `
    <section class="intro section" id="about">
      <div class="container">
        <div class="intro__grid">
          <!-- Text Content -->
          <div class="intro__text" #textBlock>
            <span class="text-eyebrow reveal-up">ABOUT US</span>
            <h2 class="intro__heading reveal-up">
              YOUR STORY.<br>
              YOUR PEOPLE.<br>
              YOUR DANCE.
            </h2>
            <p class="text-body-lg reveal-up">
              Every wedding has a rhythm of its own.
            </p>
            <p class="text-body reveal-up">
              We create choreography that brings couples, families and friends
              together — transforming music into moments you'll remember forever.
            </p>
            <p class="text-body reveal-up">
              From the first meeting to the final performance, every step is
              designed around your story, your music, and the people who matter most.
            </p>
            <span class="intro__handwritten reveal-up">Made for your moment.</span>
          </div>

          <!-- Image -->
          <div class="intro__image-wrapper" #imageWrapper>
            <div class="intro__image-reveal" #imageReveal>
              <img
                [src]="introImage"
                appImageFallback
                alt="Couple performing their first dance at a beautifully decorated wedding venue"
                class="intro__image"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .intro {
      background: var(--color-ivory);
      overflow: hidden;
    }

    .intro__grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: clamp(3rem, 6vw, 6rem);
      align-items: center;

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 2.5rem;
      }
    }

    .intro__text {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .intro__heading {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 4.5vw, 3.5rem);
      font-weight: 300;
      line-height: 1.15;
      letter-spacing: -0.01em;
      color: var(--color-charcoal);
      margin-top: 0.75rem;
    }

    .intro__handwritten {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 1.25rem;
      color: var(--color-champagne);
      margin-top: 1rem;
    }

    .intro__image-wrapper {
      position: relative;

      @media (max-width: 768px) {
        order: -1;
      }
    }

    .intro__image-reveal {
      overflow: hidden;
      clip-path: inset(0 0 0 0);
    }

    .intro__image {
      width: 100%;
      height: auto;
      aspect-ratio: 3 / 4;
      object-fit: cover;
      display: block;
      transition: transform 0.8s cubic-bezier(0.25, 0.1, 0.25, 1);

      &:hover {
        transform: scale(1.03);
      }
    }
  `],
})
export class IntroComponent implements AfterViewInit {
  @ViewChild('textBlock') textBlock!: ElementRef;
  @ViewChild('imageWrapper') imageWrapper!: ElementRef;
  @ViewChild('imageReveal') imageReveal!: ElementRef;

  introImage = WEDDING_IMAGES.intro;

  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    // Reveal text elements
    const revealElements = this.textBlock.nativeElement.querySelectorAll('.reveal-up');
    this.animationService.revealOnScroll(
      Array.from(revealElements) as HTMLElement[],
      { type: 'fadeUp', stagger: 0.12, duration: 0.9 }
    );

    // Image reveal with mask
    this.animationService.imageReveal(this.imageReveal.nativeElement, {
      direction: 'left',
      duration: 1.4,
      start: 'top 75%',
    });

    // Parallax on image
    this.animationService.parallax(this.imageWrapper.nativeElement, {
      speed: -30,
      start: 'top bottom',
      end: 'bottom top',
    });
  }
}
