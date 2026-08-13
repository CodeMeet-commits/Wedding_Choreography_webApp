import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { AnimationService } from '../../core/services/animation.service';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';

@Component({
  selector: 'app-featured-video',
  standalone: true,
  imports: [CommonModule, ImageFallbackDirective],
  template: `
    <section class="featured-video section" id="gallery">
      <div class="featured-video__wrapper" #videoWrapper>
        <!-- Background Image/Poster -->
        <div class="featured-video__bg">
          <img
            [src]="videoPoster"
            appImageFallback
            alt="Wedding dance performance"
            loading="lazy"
          />
        </div>

        <!-- Overlay -->
        <div class="featured-video__overlay">
          <div class="featured-video__content reveal-up">
            <h2 class="featured-video__title">
              ONE SONG.<br>
              A HUNDRED MEMORIES.
            </h2>
            <p class="featured-video__subtitle">Watch the moment come alive.</p>

            <!-- Play Button -->
            <button
              class="featured-video__play"
              (click)="openVideo()"
              (mouseenter)="onPlayHover()"
              (mouseleave)="onPlayLeave()"
              #playBtn
              data-cursor="video"
              aria-label="Play wedding dance video"
            >
              <div class="play-circle" #playCircle>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 3 20 12 6 21 6 3"/>
                </svg>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- Video Modal -->
      <div
        class="video-modal"
        [class.open]="isVideoOpen"
        (click)="closeVideo()"
        role="dialog"
        aria-label="Wedding dance video player"
      >
        <button class="video-modal__close" (click)="closeVideo()" aria-label="Close video">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
        <div class="video-modal__content" (click)="$event.stopPropagation()">
          <div class="video-modal__placeholder">
            <p>Video Player</p>
            <span>Your wedding dance video would play here</span>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .featured-video {
      padding: 0;
      background: var(--color-charcoal);
    }

    .featured-video__wrapper {
      position: relative;
      width: 100%;
      height: 80vh;
      min-height: 500px;
      overflow: hidden;

      @media (max-width: 768px) {
        height: 60vh;
        min-height: 400px;
      }
    }

    .featured-video__bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 8s ease;
      }

      &:hover img {
        transform: scale(1.05);
      }
    }

    .featured-video__overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        135deg,
        rgba(37, 35, 35, 0.6) 0%,
        rgba(74, 23, 37, 0.4) 100%
      );
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
    }

    .featured-video__content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .featured-video__title {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 5vw, 4rem);
      font-weight: 300;
      line-height: 1.15;
      color: white;
      letter-spacing: -0.01em;
    }

    .featured-video__subtitle {
      font-family: var(--font-sans);
      font-size: 1rem;
      color: rgba(255, 255, 255, 0.7);
      letter-spacing: 0.05em;
    }

    .featured-video__play {
      margin-top: 1rem;
      background: none;
      border: none;
      cursor: pointer;
      padding: 0;
    }

    .play-circle {
      width: 90px;
      height: 90px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      transition: all 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);
      backdrop-filter: blur(4px);

      svg {
        margin-left: 4px;
        transition: transform 0.3s;
      }

      &:hover {
        width: 110px;
        height: 110px;
        border-color: var(--color-champagne);
        background: rgba(201, 169, 110, 0.15);

        svg {
          transform: scale(1.1);
        }
      }

      @media (max-width: 768px) {
        width: 70px;
        height: 70px;
      }
    }

    /* Video Modal */
    .video-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.95);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.5s ease;
      cursor: pointer;

      &.open {
        opacity: 1;
        pointer-events: all;
      }
    }

    .video-modal__close {
      position: absolute;
      top: 2rem;
      right: 2rem;
      color: white;
      cursor: pointer;
      background: none;
      border: none;
      padding: 0.5rem;
      transition: transform 0.3s;

      &:hover {
        transform: rotate(90deg);
      }
    }

    .video-modal__content {
      width: 80%;
      max-width: 900px;
      aspect-ratio: 16 / 9;
      background: var(--color-charcoal);
      cursor: default;
    }

    .video-modal__placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--color-warm-gray);
      gap: 0.5rem;

      p {
        font-family: var(--font-serif);
        font-size: 1.5rem;
      }

      span {
        font-family: var(--font-sans);
        font-size: 0.85rem;
      }
    }
  `],
})
export class FeaturedVideoComponent implements AfterViewInit {
  @ViewChild('videoWrapper') videoWrapper!: ElementRef;
  @ViewChild('playBtn') playBtn!: ElementRef;
  @ViewChild('playCircle') playCircle!: ElementRef;

  videoPoster = WEDDING_IMAGES.videoPoster;

  isVideoOpen = false;

  constructor(private animationService: AnimationService) {}

  ngAfterViewInit(): void {
    const content = this.videoWrapper.nativeElement.querySelector('.featured-video__content');
    if (content) {
      this.animationService.revealOnScroll(content, {
        type: 'fadeUp',
        duration: 1,
        start: 'top 75%',
      });
    }
  }

  onPlayHover(): void {
    gsap.to(this.playCircle.nativeElement, {
      width: 110,
      height: 110,
      duration: 0.4,
      ease: 'power2.out',
    });
  }

  onPlayLeave(): void {
    gsap.to(this.playCircle.nativeElement, {
      width: 90,
      height: 90,
      duration: 0.4,
      ease: 'power2.out',
    });
  }

  openVideo(): void {
    this.isVideoOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeVideo(): void {
    this.isVideoOpen = false;
    document.body.style.overflow = '';
  }
}
