import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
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
          <!-- Rotated video wrapper -->
          <div class="video-rotate-wrapper">
            <video
              #videoPlayer
              class="video-modal__player"
              [src]="videoSrc"
              playsinline
              preload="metadata"
              (timeupdate)="onTimeUpdate()"
              (loadedmetadata)="onMetadataLoaded()"
              (play)="isPlaying = true"
              (pause)="isPlaying = false"
              (ended)="isPlaying = false"
              (click)="togglePlay()"
            >
              Your browser does not support the video tag.
            </video>
          </div>

          <!-- Custom Controls (unrotated) -->
          <div class="video-controls">
            <!-- Play/Pause -->
            <button class="vc-btn" (click)="togglePlay()" [attr.aria-label]="isPlaying ? 'Pause' : 'Play'">
              <svg *ngIf="!isPlaying" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 3 20 12 6 21 6 3"/>
              </svg>
              <svg *ngIf="isPlaying" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <rect x="5" y="3" width="4" height="18"/><rect x="15" y="3" width="4" height="18"/>
              </svg>
            </button>

            <!-- Time -->
            <span class="vc-time">{{ formatTime(currentTime) }}</span>

            <!-- Seek Bar -->
            <input
              type="range"
              class="vc-seek"
              min="0"
              [max]="duration"
              [value]="currentTime"
              step="0.1"
              (input)="onSeek($event)"
              aria-label="Seek"
            />

            <!-- Duration -->
            <span class="vc-time">{{ formatTime(duration) }}</span>

            <!-- Volume -->
            <button class="vc-btn" (click)="toggleMute()" [attr.aria-label]="isMuted ? 'Unmute' : 'Mute'">
              <svg *ngIf="!isMuted" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0012 8.5v1.52a3 3 0 010 3.96V15.5a4.5 4.5 0 004.5-3.5zM14 3.23v2.06a7 7 0 010 13.42v2.06A9 9 0 0014 3.23z"/>
              </svg>
              <svg *ngIf="isMuted" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.59.91l1.41-1.41 1.41 1.41L20.83 12l-1.42 1.41-1.41-1.41-1.41 1.41-1.42-1.41 1.42-1.42-1.42-1.41 1.42-1.42z"/>
              </svg>
            </button>

            <!-- Fullscreen -->
            <button class="vc-btn" (click)="toggleFullscreen()" aria-label="Fullscreen">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
              </svg>
            </button>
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
      z-index: 10;
      transition: transform 0.3s;

      &:hover {
        transform: rotate(90deg);
      }
    }

    .video-modal__content {
      position: relative;
      width: 90%;
      max-width: 960px;
      background: #000;
      border-radius: 8px;
      overflow: hidden;
      cursor: default;
      box-shadow: 0 25px 80px rgba(0, 0, 0, 0.6);
    }

    /* Rotated video wrapper — only the video rotates, not controls */
    .video-rotate-wrapper {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background: #000;
    }

    .video-modal__player {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: #000;
      cursor: pointer;
    }

    /* Custom Controls */
    .video-controls {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.6rem 1rem;
      background: linear-gradient(to top, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.7));
      color: #fff;
      font-family: var(--font-sans, sans-serif);
      font-size: 0.8rem;
    }

    .vc-btn {
      background: none;
      border: none;
      color: #fff;
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.85;
      transition: opacity 0.2s;

      &:hover {
        opacity: 1;
      }
    }

    .vc-time {
      font-variant-numeric: tabular-nums;
      min-width: 3.2rem;
      text-align: center;
      opacity: 0.9;
      user-select: none;
    }

    .vc-seek {
      flex: 1;
      height: 4px;
      -webkit-appearance: none;
      appearance: none;
      background: rgba(255, 255, 255, 0.25);
      border-radius: 2px;
      outline: none;
      cursor: pointer;
      transition: height 0.15s;

      &:hover {
        height: 6px;
      }

      &::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--color-champagne, #c9a96e);
        cursor: pointer;
        border: none;
      }

      &::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--color-champagne, #c9a96e);
        cursor: pointer;
        border: none;
      }
    }
  `],
})
export class FeaturedVideoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('videoWrapper') videoWrapper!: ElementRef;
  @ViewChild('playBtn') playBtn!: ElementRef;
  @ViewChild('playCircle') playCircle!: ElementRef;
  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  videoPoster = WEDDING_IMAGES.videoPoster;
  videoSrc = 'https://ikgwhpfg3swxfb4e.private.blob.vercel-storage.com/MDA___MCC_on_Instagram___MIHIR___ANJALI_S_SHAANDAR_SANGEET_NIGHT_%E2%9D%A4%EF%B8%8F%E2%9C%A8%EF%B8%8F_@mihirmj77__@anjalibhanushali15___Video_by__SV_FILMS__@shah_vaibhav_00_____@sv_f(720p)_1%20(1).mp4?vercel-blob-delegation=eyJzdG9yZUlkIjoic3RvcmVfaWtnV2hwZmczU3d4ZkI0RSIsIm93bmVySWQiOiJ0ZWFtXzhhUEpXbldVRFNZbWZvMDZxZVJVQnEyZiIsInBhdGhuYW1lIjoiKiIsIm9wZXJhdGlvbnMiOlsiZ2V0IiwiaGVhZCJdLCJ2YWxpZFVudGlsIjoxNzg4NTE1NzQ2MDMwLCJpYXQiOjE3ODg0NzI1NDY4MTV9.ziCSj8V6HsdoUldANucQ-93xxmwJDFyQtV6xNCFe1O4&vercel-blob-signature=ewolkuhyTm9amuBKqXDt0KzAVxS1lrHXfGsPLoaGSrU';

  isVideoOpen = false;
  isPlaying = false;
  isMuted = false;
  currentTime = 0;
  duration = 0;

  private fullscreenChangeHandler = () => this.onFullscreenChange();

  constructor(private animationService: AnimationService) { }

  ngAfterViewInit(): void {
    const content = this.videoWrapper.nativeElement.querySelector('.featured-video__content');
    if (content) {
      this.animationService.revealOnScroll(content, {
        type: 'fadeUp',
        duration: 1,
        start: 'top 75%',
      });
    }
    document.addEventListener('fullscreenchange', this.fullscreenChangeHandler);
  }

  ngOnDestroy(): void {
    document.removeEventListener('fullscreenchange', this.fullscreenChangeHandler);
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
    setTimeout(() => {
      if (this.videoPlayer?.nativeElement) {
        this.videoPlayer.nativeElement.play().catch(() => { });
      }
    }, 300);
  }

  closeVideo(): void {
    this.isVideoOpen = false;
    document.body.style.overflow = '';
    if (this.videoPlayer?.nativeElement) {
      this.videoPlayer.nativeElement.pause();
      this.videoPlayer.nativeElement.currentTime = 0;
    }
  }

  togglePlay(): void {
    const vid = this.videoPlayer?.nativeElement;
    if (!vid) return;
    vid.paused ? vid.play() : vid.pause();
  }

  toggleMute(): void {
    const vid = this.videoPlayer?.nativeElement;
    if (!vid) return;
    vid.muted = !vid.muted;
    this.isMuted = vid.muted;
  }

  onTimeUpdate(): void {
    this.currentTime = this.videoPlayer?.nativeElement?.currentTime ?? 0;
  }

  onMetadataLoaded(): void {
    this.duration = this.videoPlayer?.nativeElement?.duration ?? 0;
  }

  onSeek(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (this.videoPlayer?.nativeElement) {
      this.videoPlayer.nativeElement.currentTime = parseFloat(input.value);
    }
  }

  toggleFullscreen(): void {
    const container = this.videoPlayer?.nativeElement?.closest('.video-modal__content') as HTMLElement;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(() => { });
    } else {
      document.exitFullscreen();
    }
  }

  private onFullscreenChange(): void {
    // placeholder for any fullscreen state tracking
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}


