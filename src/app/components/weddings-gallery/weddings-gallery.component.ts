import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  QueryList,
  ViewChildren,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimationService } from '../../core/services/animation.service';
import { ResponsiveService } from '../../core/services/responsive.service';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { FloatingPhoto } from '../../core/three/floating-photo';
import { ParticleSystem } from '../../core/three/particle-system';

gsap.registerPlugin(ScrollTrigger);

interface GalleryItem {
  id: number;
  image: string;
  title: string;
  location: string;
  category: 'COUPLES' | 'SANGEET' | 'FAMILY' | 'BRIDAL' | 'BEHIND THE SCENES';
  tagline: string;
  spanClass: string;
  hasVideo?: boolean;
  aspectRatio?: string;
}

interface WeddingStoryCard {
  title: string;
  subtitle: string;
  quote: string;
  location: string;
  year: string;
  image: string;
}

@Component({
  selector: 'app-weddings-gallery',
  standalone: true,
  imports: [CommonModule, ImageFallbackDirective],
  template: `
    <section class="gallery-root" id="weddings" #gallerySection>
      <!-- 1. Editorial Section Intro -->
      <div class="gallery-intro section">
        <div class="container">
          <div class="gallery-intro__grid">
            <div class="gallery-intro__text">
              <div class="gallery-intro__header">
                <span class="text-eyebrow reveal-up">REAL WEDDINGS</span>
                <div class="gallery-intro__counter" #counterEl>
                  <span class="counter-current">{{ formatNumber(activeItemIndex) }}</span>
                  <span class="counter-divider">/</span>
                  <span class="counter-total">{{ formatNumber(filteredItems.length) }}</span>
                </div>
              </div>

              <h2 class="gallery-intro__heading reveal-up">
                MOMENTS<br>WE'VE DANCED THROUGH.
              </h2>
              <div class="gallery-intro__gold-line reveal-up"></div>
              <p class="text-body-lg gallery-intro__subtext reveal-up">
                “Every performance becomes part of a bigger story — the laughter, the nerves, the music,
                the people and the moment everyone remembers.”
              </p>
            </div>

            <div class="gallery-intro__side-card reveal-up">
              <div class="side-card__image-wrap">
                <img
                  [src]="images.hero[1]"
                  appImageFallback
                  alt="Sangeet rehearsal details"
                  loading="lazy"
                  class="side-card__img"
                />
              </div>
              <div class="side-card__badge">
                <span>EST. 2026</span>
                <p>Curated Performances</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Featured Wedding Hero -->
      <div class="featured-hero">
        <div class="container">
          <div class="featured-hero__wrapper reveal-up" #featuredHero>
            <div class="featured-hero__main-image">
              <img
                [src]="images.hero[0]"
                appImageFallback
                alt="Priya & Arjun Featured Sangeet Performance"
                loading="lazy"
              />
              <div class="featured-hero__vignette"></div>
            </div>

            <div class="featured-hero__card" #featuredCard>
              <span class="featured-hero__badge">FEATURED STORY</span>
              <h3 class="featured-hero__title">PRIYA & ARJUN</h3>
              <p class="featured-hero__details">SANGEET &bull; AHMEDABAD</p>
              <p class="featured-hero__desc">
                An unforgettable night on the grand stage combining regal Kathak-infused storytelling
                with high-octane Bollywood celebrations.
              </p>
              <a href="#contact" class="featured-hero__link">
                <span>VIEW STORY</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Asymmetric Editorial Masonry Gallery & Filters -->
      <div class="editorial-gallery section">
        <div class="container">
          <!-- Storytelling Filters -->
          <div class="gallery-filters reveal-up" #filtersContainer>
            <button
              *ngFor="let cat of categories"
              class="gallery-filter-btn"
              [class.active]="activeCategory === cat"
              (click)="filterByCategory(cat)"
            >
              {{ cat }}
            </button>
          </div>

          <!-- Masonry Grid -->
          <div class="gallery-grid" #galleryGrid>
            <div
              *ngFor="let item of filteredItems; let i = index"
              class="gallery-card"
              [ngClass]="item.spanClass"
              (mouseenter)="onCardHover($event, i)"
              (mouseleave)="onCardLeave($event)"
            >
              <div class="gallery-card__inner">
                <img
                  [src]="item.image"
                  appImageFallback
                  [alt]="item.title + ' ' + item.tagline"
                  loading="lazy"
                  class="gallery-card__img"
                />
                <div class="gallery-card__overlay">
                  <span class="gallery-card__category">{{ item.category }}</span>
                  <h4 class="gallery-card__title">{{ item.title }}</h4>
                  <p class="gallery-card__meta">{{ item.location }} &bull; {{ item.tagline }}</p>
                  <a href="#contact" class="gallery-card__btn">
                    <span>VIEW STORY</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Interactive 3D Photo Canvas Section -->
      <div class="floating-3d-section" *ngIf="webglAvailable && !isMobile">
        <div class="floating-3d__header container">
          <span class="text-eyebrow">SUBTLE 3D MOMENTS</span>
          <h3 class="floating-3d__title">MEMORIES FLOATING IN RHYTHM</h3>
        </div>
        <div class="floating-3d__canvas-container" #canvasContainer>
          <canvas #gallery3dCanvas class="floating-3d__canvas"></canvas>
        </div>
      </div>

      <!-- 5. 3 Large Featured Wedding Story Cards -->
      <div class="story-cards section">
        <div class="container">
          <div class="story-cards__grid">
            <div
              *ngFor="let card of storyCards; let i = index"
              class="story-card reveal-up"
            >
              <div class="story-card__image-container">
                <img [src]="card.image" appImageFallback [alt]="card.title" loading="lazy" />
              </div>
              <div class="story-card__content">
                <span class="story-card__meta">{{ card.location }} &bull; {{ card.year }}</span>
                <h3 class="story-card__title">{{ card.title }}</h3>
                <p class="story-card__quote">“{{ card.quote }}”</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. Behind The Scenes Rehearsal Gallery -->
      <div class="bts-section section">
        <div class="container">
          <div class="bts-header reveal-up">
            <span class="text-eyebrow">BEHIND THE SCENES</span>
            <h3 class="bts-title">BEFORE THE SPOTLIGHT.</h3>
            <p class="text-body bts-desc">
              Real rehearsals, shared laughs, step-by-step guidance, and family bond building before the big stage.
            </p>
          </div>

          <div class="bts-track" #btsTrack>
            <div *ngFor="let bts of btsItems; let i = index" class="bts-card">
              <div class="bts-card__image-wrap">
                <img [src]="bts.image" appImageFallback [alt]="bts.caption" loading="lazy" />
              </div>
              <p class="bts-card__caption">{{ bts.caption }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .gallery-root {
      background: var(--color-ivory);
    }

    /* Intro */
    .gallery-intro {
      background: var(--color-ivory);
      padding-bottom: 2rem;
    }

    .gallery-intro__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .gallery-intro__counter {
      font-family: var(--font-serif);
      font-size: 1.25rem;
      letter-spacing: 0.1em;
      color: var(--color-champagne);
    }

    .counter-current { font-weight: 600; }
    .counter-divider { margin: 0 0.25rem; opacity: 0.5; }
    .counter-total { opacity: 0.6; }

    .gallery-intro__grid {
      display: grid;
      grid-template-columns: 1.8fr 1fr;
      gap: 4rem;
      align-items: center;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
        gap: 2rem;
      }
    }

    .gallery-intro__heading {
      font-family: var(--font-serif);
      font-size: clamp(2.2rem, 5vw, 4rem);
      font-weight: 300;
      line-height: 1.08;
      color: var(--color-charcoal);
      margin-bottom: 1.5rem;
    }

    .gallery-intro__gold-line {
      width: 80px;
      height: 2px;
      background: var(--color-champagne);
      margin-bottom: 1.5rem;
    }

    .gallery-intro__subtext {
      max-width: 600px;
      font-style: italic;
      color: var(--color-warm-gray);
    }

    .gallery-intro__side-card {
      position: relative;
      background: var(--color-beige);
      padding: 1rem;
      border: 1px solid rgba(201, 169, 110, 0.3);
      box-shadow: 0 15px 35px rgba(0,0,0,0.04);
    }

    .side-card__image-wrap {
      width: 100%;
      height: 220px;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s ease;
      }

      &:hover img { transform: scale(1.05); }
    }

    .side-card__badge {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.75rem;
      font-family: var(--font-sans);
      font-size: 0.75rem;
      letter-spacing: 0.1em;
      color: var(--color-burgundy);
      font-weight: 500;
    }

    /* Featured Hero */
    .featured-hero {
      padding: 3rem 0;
      background: var(--color-ivory);
    }

    .featured-hero__wrapper {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
    }

    .featured-hero__main-image {
      position: relative;
      width: 75%;
      height: 520px;
      overflow: hidden;

      @media (max-width: 900px) {
        width: 100%;
        height: 380px;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 20%;
        transition: transform 0.8s cubic-bezier(0.25, 0.1, 0.25, 1);
      }

      .featured-hero__wrapper:hover & img {
        transform: scale(1.04);
      }
    }

    .featured-hero__vignette {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent 40%, rgba(37,35,35,0.4) 100%);
    }

    .featured-hero__card {
      position: absolute;
      right: 0;
      width: 38%;
      background: rgba(247, 243, 236, 0.95);
      backdrop-filter: blur(12px);
      padding: 2.5rem;
      border: 1px solid var(--color-champagne);
      box-shadow: 0 20px 50px rgba(74, 23, 37, 0.1);
      transition: transform 0.5s ease;

      @media (max-width: 900px) {
        position: relative;
        width: 100%;
        margin-top: -3rem;
        padding: 1.75rem;
      }
    }

    .featured-hero__badge {
      font-family: var(--font-sans);
      font-size: 0.65rem;
      letter-spacing: 0.2em;
      color: var(--color-champagne-dark);
      font-weight: 600;
    }

    .featured-hero__title {
      font-family: var(--font-serif);
      font-size: 2rem;
      font-weight: 400;
      color: var(--color-burgundy);
      margin: 0.5rem 0 0.25rem;
    }

    .featured-hero__details {
      font-family: var(--font-sans);
      font-size: 0.75rem;
      letter-spacing: 0.15em;
      color: var(--color-warm-gray);
      margin-bottom: 1rem;
    }

    .featured-hero__desc {
      font-family: var(--font-sans);
      font-size: 0.9rem;
      line-height: 1.6;
      color: var(--color-charcoal);
      margin-bottom: 1.5rem;
    }

    .featured-hero__link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--font-sans);
      font-size: 0.75rem;
      letter-spacing: 0.15em;
      font-weight: 600;
      color: var(--color-burgundy);
      text-decoration: none;
      transition: gap 0.3s ease;

      &:hover { gap: 0.85rem; }
    }

    /* Asymmetric Editorial Gallery */
    .editorial-gallery {
      background: var(--color-beige);
      padding: 5rem 0;
    }

    .gallery-filters {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 3.5rem;
      justify-content: center;
    }

    .gallery-filter-btn {
      font-family: var(--font-sans);
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      padding: 0.65rem 1.5rem;
      color: var(--color-warm-gray);
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover { color: var(--color-burgundy); }
      &.active {
        color: var(--color-burgundy);
        border-color: var(--color-champagne);
        background: var(--color-ivory);
        box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      }
    }

    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: 1.5rem;
      grid-auto-flow: dense;

      @media (max-width: 768px) {
        display: flex;
        flex-direction: column;
      }
    }

    .gallery-card {
      position: relative;
      overflow: hidden;
      cursor: pointer;
      background: var(--color-ivory);
      border: 1px solid rgba(232, 222, 208, 0.8);
      transition: box-shadow 0.4s ease;

      &:hover {
        box-shadow: 0 20px 45px rgba(74, 23, 37, 0.12);
      }

      &.col-8 { grid-column: span 8; height: 440px; }
      &.col-4 { grid-column: span 4; height: 440px; }
      &.col-6 { grid-column: span 6; height: 380px; }
      &.col-12 { grid-column: span 12; height: 480px; }

      @media (max-width: 900px) {
        &.col-8, &.col-4, &.col-6, &.col-12 {
          grid-column: span 12;
          height: 350px;
        }
      }
    }

    .gallery-card__inner {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    .gallery-card__img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      transition: transform 0.6s cubic-bezier(0.25, 0.1, 0.25, 1);

      .gallery-card:hover & {
        transform: scale(1.05);
      }
    }

    .gallery-card__overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(37,35,35,0.85) 0%, rgba(37,35,35,0.2) 60%, transparent 100%);
      opacity: 0;
      transition: opacity 0.4s ease;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 2rem;
      color: var(--color-ivory);

      .gallery-card:hover & { opacity: 1; }
    }

    .gallery-card__category {
      font-family: var(--font-sans);
      font-size: 0.65rem;
      letter-spacing: 0.2em;
      color: var(--color-champagne);
    }

    .gallery-card__title {
      font-family: var(--font-serif);
      font-size: 1.6rem;
      font-weight: 300;
      margin: 0.25rem 0;
    }

    .gallery-card__meta {
      font-family: var(--font-sans);
      font-size: 0.8rem;
      opacity: 0.85;
      margin-bottom: 1rem;
    }

    .gallery-card__btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--font-sans);
      font-size: 0.7rem;
      letter-spacing: 0.15em;
      color: var(--color-champagne-light);
      text-decoration: none;
    }

    /* 3D Floating Section */
    .floating-3d-section {
      padding: 5rem 0 3rem;
      background: var(--color-ivory);
      text-align: center;
    }

    .floating-3d__title {
      font-family: var(--font-serif);
      font-size: 2.2rem;
      font-weight: 300;
      color: var(--color-charcoal);
      margin-top: 0.5rem;
    }

    .floating-3d__canvas-container {
      width: 100%;
      height: 480px;
      position: relative;
      margin-top: 1rem;
    }

    .floating-3d__canvas {
      width: 100%;
      height: 100%;
    }

    /* Story Cards */
    .story-cards {
      background: var(--color-ivory);
      padding: 5rem 0;
    }

    .story-cards__grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 2rem;

      @media (max-width: 900px) {
        grid-template-columns: 1fr;
      }
    }

    .story-card {
      background: var(--color-beige);
      border: 1px solid rgba(201, 169, 110, 0.25);
      transition: transform 0.4s ease, box-shadow 0.4s ease;

      &:hover {
        transform: translateY(-8px);
        box-shadow: 0 15px 35px rgba(74,23,37,0.08);
      }
    }

    .story-card__image-container {
      width: 100%;
      height: 240px;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s ease;
      }

      .story-card:hover & img { transform: scale(1.06); }
    }

    .story-card__content {
      padding: 2rem;
    }

    .story-card__meta {
      font-family: var(--font-sans);
      font-size: 0.65rem;
      letter-spacing: 0.2em;
      color: var(--color-champagne-dark);
      font-weight: 600;
    }

    .story-card__title {
      font-family: var(--font-serif);
      font-size: 1.5rem;
      font-weight: 400;
      color: var(--color-burgundy);
      margin: 0.5rem 0 1rem;
    }

    .story-card__quote {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 1rem;
      line-height: 1.6;
      color: var(--color-warm-gray);
    }

    /* BTS Section */
    .bts-section {
      background: var(--color-beige);
      padding: 5rem 0;
      overflow: hidden;
    }

    .bts-title {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 4vw, 3rem);
      font-weight: 300;
      color: var(--color-charcoal);
      margin: 0.5rem 0 1rem;
    }

    .bts-desc {
      max-width: 600px;
      margin-bottom: 2.5rem;
    }

    .bts-track {
      display: flex;
      gap: 1.5rem;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      padding-bottom: 1rem;

      &::-webkit-scrollbar { height: 4px; }
      &::-webkit-scrollbar-thumb { background: var(--color-champagne); border-radius: 2px; }
    }

    .bts-card {
      flex: 0 0 320px;
      scroll-snap-align: start;
      background: var(--color-ivory);
      padding: 1rem;
      border: 1px solid rgba(201, 169, 110, 0.2);

      @media (max-width: 600px) {
        flex: 0 0 280px;
      }
    }

    .bts-card__image-wrap {
      width: 100%;
      height: 200px;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.5s ease;
      }

      &:hover img { transform: scale(1.05); }
    }

    .bts-card__caption {
      font-family: var(--font-sans);
      font-size: 0.8rem;
      color: var(--color-charcoal);
      margin-top: 0.75rem;
      line-height: 1.4;
    }
  `],
})
export class WeddingsGalleryComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gallery3dCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('galleryGrid') galleryGrid!: ElementRef;
  @ViewChild('gallerySection') gallerySection!: ElementRef;

  images = WEDDING_IMAGES;
  webglAvailable = true;
  isMobile = false;
  activeItemIndex = 1;

  categories: ('ALL' | 'COUPLES' | 'SANGEET' | 'FAMILY' | 'BRIDAL' | 'BEHIND THE SCENES')[] = [
    'ALL',
    'COUPLES',
    'SANGEET',
    'FAMILY',
    'BRIDAL',
    'BEHIND THE SCENES',
  ];
  activeCategory: 'ALL' | 'COUPLES' | 'SANGEET' | 'FAMILY' | 'BRIDAL' | 'BEHIND THE SCENES' = 'ALL';

  allItems: GalleryItem[] = [
    { id: 1, image: WEDDING_IMAGES.gallery[0], title: 'Priya & Arjun', location: 'Udaipur', category: 'COUPLES', tagline: 'Royal Palace Waltz & Romantic Slow Sequence', spanClass: 'col-8' },
    { id: 2, image: WEDDING_IMAGES.gallery[1], title: 'Riya & Kunal', location: 'Jaipur', category: 'SANGEET', tagline: 'High-Energy Bollywood Stage Ensemble', spanClass: 'col-4' },
    { id: 3, image: WEDDING_IMAGES.gallery[2], title: 'Grandparents Rhythm', location: 'Mumbai', category: 'FAMILY', tagline: 'Three Generations Performing Together', spanClass: 'col-4' },
    { id: 4, image: WEDDING_IMAGES.gallery[3], title: 'Ananya Bridal Entry', location: 'Goa', category: 'BRIDAL', tagline: 'Graceful Floral Path Choreography', spanClass: 'col-8' },
    { id: 5, image: WEDDING_IMAGES.gallery[4], title: 'Meera & Rohit', location: 'Delhi', category: 'COUPLES', tagline: 'First Dance Under Sunset Canopy', spanClass: 'col-6' },
    { id: 6, image: WEDDING_IMAGES.gallery[5], title: 'Groom & Groomsmen', location: 'Bangalore', category: 'SANGEET', tagline: 'Precision Energetic Fusion Dance', spanClass: 'col-6' },
    { id: 7, image: WEDDING_IMAGES.bts[0], title: 'Studio Rehearsals', location: 'Mumbai', category: 'BEHIND THE SCENES', tagline: 'Perfecting Steps Before The Night', spanClass: 'col-4' },
    { id: 8, image: WEDDING_IMAGES.bts[1], title: 'Family Practice', location: 'Ahmedabad', category: 'BEHIND THE SCENES', tagline: 'Shared Smiles & Joyful Steps', spanClass: 'col-8' },
  ];

  filteredItems: GalleryItem[] = [...this.allItems];

  storyCards: WeddingStoryCard[] = [
    {
      title: 'THE SANGEET NIGHT',
      subtitle: 'AHMEDABAD',
      location: 'Udaipur Palace',
      year: '2026',
      quote: 'Two families. One stage. One unforgettable night of rhythm and happiness.',
      image: WEDDING_IMAGES.gallery[1],
    },
    {
      title: 'THE FIRST DANCE',
      subtitle: 'JAIPUR',
      location: 'Jaipur Fort',
      year: '2026',
      quote: 'A song crafted around their journey that became their lifelong memory.',
      image: WEDDING_IMAGES.gallery[4],
    },
    {
      title: 'FAMILY CELEBRATION',
      subtitle: 'MUMBAI',
      location: 'Taj Lands End',
      year: '2026',
      quote: 'Three generations coming together to own the dance floor with pride.',
      image: WEDDING_IMAGES.gallery[2],
    },
  ];

  btsItems = [
    { image: WEDDING_IMAGES.bts[0], caption: 'Couples mastering step timing in private rehearsals' },
    { image: WEDDING_IMAGES.bts[1], caption: 'Family members bonding during weekend practice sessions' },
    { image: WEDDING_IMAGES.bts[2], caption: 'Bridesmaids polishing intricate hand movements' },
    { image: WEDDING_IMAGES.bts[3], caption: 'Groom & best men rehearsing stage entry formations' },
  ];

  // 3D Scene setup
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private floatingPhotos: FloatingPhoto[] = [];
  private dustParticles!: ParticleSystem;
  private animationId: number | null = null;
  private clock = new THREE.Clock();

  constructor(
    private ngZone: NgZone,
    private animationService: AnimationService,
    private responsiveService: ResponsiveService
  ) {}

  ngAfterViewInit(): void {
    this.isMobile = this.responsiveService.current.isMobile;
    this.webglAvailable = this.responsiveService.current.webglAvailable;

    if (this.webglAvailable && !this.isMobile && this.canvasRef) {
      this.init3dGallery();
    }

    this.initScrollAnimations();
  }

  filterByCategory(cat: 'ALL' | 'COUPLES' | 'SANGEET' | 'FAMILY' | 'BRIDAL' | 'BEHIND THE SCENES'): void {
    this.activeCategory = cat;

    if (cat === 'ALL') {
      this.filteredItems = [...this.allItems];
    } else {
      this.filteredItems = this.allItems.filter(item => item.category === cat);
    }

    this.activeItemIndex = 1;

    setTimeout(() => {
      const cards = this.galleryGrid.nativeElement.querySelectorAll('.gallery-card');
      gsap.fromTo(
        cards,
        { opacity: 0, scale: 0.95, y: 20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' }
      );
    });
  }

  formatNumber(val: number): string {
    return val < 10 ? `0${val}` : `${val}`;
  }

  onCardHover(event: MouseEvent, index: number): void {
    this.activeItemIndex = index + 1;
  }

  onCardLeave(event: MouseEvent): void {}

  private init3dGallery(): void {
    this.ngZone.runOutsideAngular(() => {
      const canvas = this.canvasRef.nativeElement;
      const width = canvas.clientWidth || 1200;
      const height = canvas.clientHeight || 480;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
      this.camera.position.set(0, 0, 5);

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(width, height);
      this.renderer.setClearColor(0x000000, 0);

      const ambientLight = new THREE.AmbientLight(0xF7F3EC, 0.9);
      this.scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xC9A96E, 0.7);
      directionalLight.position.set(4, 4, 4);
      this.scene.add(directionalLight);

      const floatingConfigs = [
        { pos: [-2.2, 0.6, -1], rot: [0, 0.08, -0.04], scale: 1.2 },
        { pos: [0, 0, 0], rot: [0, -0.04, 0.02], scale: 1.6 },
        { pos: [2.2, -0.5, -1.2], rot: [0, -0.1, -0.03], scale: 1.1 },
      ];

      const sampleImages = [WEDDING_IMAGES.gallery[0], WEDDING_IMAGES.gallery[1], WEDDING_IMAGES.gallery[3]];

      floatingConfigs.forEach((c, idx) => {
        const photo = new FloatingPhoto({
          textureUrl: sampleImages[idx],
          position: new THREE.Vector3(c.pos[0], c.pos[1], c.pos[2]),
          rotation: new THREE.Euler(c.rot[0], c.rot[1], c.rot[2]),
          scale: c.scale,
          parallaxIntensity: 0.05,
          floatSpeed: 0.6 + idx * 0.2,
          floatAmplitude: 0.1,
        });
        this.floatingPhotos.push(photo);
        this.scene.add(photo.mesh);
      });

      this.dustParticles = new ParticleSystem({
        count: 35,
        color: 0xC9A96E,
        size: 0.02,
        spread: new THREE.Vector3(8, 4, 4),
        speed: 0.15,
        opacity: 0.3,
        type: 'dust',
      });
      this.scene.add(this.dustParticles.points);

      const animate = () => {
        this.animationId = requestAnimationFrame(animate);
        const time = this.clock.getElapsedTime();
        const delta = this.clock.getDelta();

        this.floatingPhotos.forEach(p => p.update(time, delta));
        this.dustParticles.update(time, delta);

        this.renderer.render(this.scene, this.camera);
      };
      animate();
    });
  }

  private initScrollAnimations(): void {
    const revealElements = this.gallerySection?.nativeElement?.querySelectorAll('.reveal-up');
    if (revealElements && revealElements.length > 0) {
      this.animationService.revealOnScroll(Array.from(revealElements) as HTMLElement[], {
        type: 'fadeUp',
        stagger: 0.1,
        duration: 0.8,
      });
    }
  }

  ngOnDestroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.floatingPhotos.forEach(p => p.dispose());
    this.dustParticles?.dispose();
    this.renderer?.dispose();
  }
}

