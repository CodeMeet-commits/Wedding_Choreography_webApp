import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  ViewChild,
  NgZone,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MagneticButtonComponent } from '../../shared/magnetic-button/magnetic-button.component';
import { ResponsiveService } from '../../core/services/responsive.service';
import { FloatingPhoto } from '../../core/three/floating-photo';
import { ParticleSystem } from '../../core/three/particle-system';
import { CameraController } from '../../core/three/camera-controller';
import { WEDDING_IMAGES } from '../../core/config/image.config';
import { FLOATING_WEDDING_PHOTOS, FloatingWeddingPhotoConfig } from '../../core/config/floating-photos.config';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-hero-3d',
  standalone: true,
  imports: [CommonModule, MagneticButtonComponent],
  template: `
    <section class="hero" id="hero" #heroSection>
      <!-- Three.js Canvas -->
      <canvas
        class="hero__canvas"
        #heroCanvas
        aria-hidden="true"
      ></canvas>

      <!-- Fallback background image for no-WebGL -->
      <div class="hero__fallback" *ngIf="!webglAvailable" style="background-image: url('images/wedding-1.jpg')"></div>

      <!-- Content Overlay -->
      <div class="hero__content" #heroContent>
        <div class="hero__inner">
          <!-- Eyebrow -->
          <p class="hero__eyebrow reveal-up" #eyebrow>
            WEDDING CHOREOGRAPHY &bull; MEMORIES &bull; MOMENTS
          </p>

          <!-- Exact Hero Slogan Container -->
          <div class="hero-slogan">
            <h1 class="hero__title" #heroTitle>
              <span class="hero__title-line reveal-up" #titleLine1>Dance Every Moment.</span>
              <span class="hero__title-line reveal-up" #titleLine2>Treasure Every Memory.</span>
            </h1>
          </div>

          <!-- Subtitle -->
          <p class="hero__subtitle reveal-up" #subtitle>
            Wedding choreography crafted around your story, your people,
            and your unforgettable moments.
          </p>

          <!-- CTA Buttons -->
          <div class="hero__buttons reveal-up" #buttons>
            <app-magnetic-button variant="primary" ariaLabel="Start your story">
              START YOUR STORY
            </app-magnetic-button>
            <app-magnetic-button variant="secondary" ariaLabel="Explore weddings">
              EXPLORE WEDDINGS
            </app-magnetic-button>
          </div>
        </div>

        <!-- Floating Photo HTML Editorial Labels -->
        <div class="hero__labels" *ngIf="!isMobile">
          <div
            *ngFor="let photo of photoConfigs; let i = index"
            class="hero__label-tag"
            [ngClass]="'tag-' + photo.id"
          >
            <span class="tag-title">{{ photo.title }}</span>
            <span class="tag-details" [innerHTML]="photo.details"></span>
          </div>
        </div>

        <!-- Scroll Indicator -->
        <div class="hero__scroll-indicator" #scrollIndicator>
          <span class="hero__scroll-text">SCROLL TO DISCOVER</span>
          <div class="hero__scroll-arrow">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 5v14M5 12l7 7-7 7"/>
            </svg>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      position: relative;
      width: 100%;
      height: 100vh;
      height: 100svh;
      overflow: hidden;
      background: var(--color-ivory);
    }

    .hero__canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
    }

    .hero__fallback {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      background-size: cover;
      background-position: center;
      opacity: 0.25;
    }

    .hero__content {
      position: relative;
      z-index: 20;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 0 clamp(1.5rem, 4vw, 4rem);
      pointer-events: none;
    }

    .hero__inner {
      max-width: 900px;
      pointer-events: auto;
    }

    .hero__eyebrow {
      font-family: var(--font-sans);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: var(--color-champagne-dark);
      margin-bottom: 2rem;

      @media (max-width: 768px) {
        font-size: 0.6rem;
        letter-spacing: 0.2em;
        margin-bottom: 1.25rem;
      }
    }

    .hero-slogan {
      display: block;
      margin: 0 auto 2rem;
      position: relative;
      z-index: 20;

      @media (max-width: 768px) {
        margin-bottom: 1.5rem;
      }
    }

    .hero__title {
      margin: 0;
    }

    .hero__title-line {
      display: block;
      font-family: var(--font-serif);
      font-size: clamp(2rem, 6vw, 4rem);
      font-weight: 400;
      line-height: 1.05;
      letter-spacing: -0.02em;
      color: var(--color-burgundy);
      opacity: 1 !important;
      visibility: visible !important;

      @media (max-width: 768px) {
        font-size: clamp(2.4rem, 9.5vw, 4.5rem);
        line-height: 0.95;
      }
    }

    .hero__subtitle {
      font-family: var(--font-sans);
      font-size: clamp(0.95rem, 1.5vw, 1.125rem);
      line-height: 1.7;
      color: var(--color-warm-gray);
      max-width: 550px;
      margin: 0 auto 2.5rem;

      @media (max-width: 768px) {
        font-size: 0.85rem;
        line-height: 1.5;
        margin-bottom: 1.75rem;
        max-width: 320px;
      }
    }

    .hero__buttons {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;

      @media (max-width: 480px) {
        flex-direction: column;
        width: 100%;

        ::ng-deep .magnetic-button {
          width: 100%;
        }
      }
    }

    .hero__labels {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .hero__label-tag {
      position: absolute;
      background: rgba(247, 243, 236, 0.92);
      backdrop-filter: blur(8px);
      padding: 0.4rem 0.8rem;
      border: 1px solid var(--color-champagne);
      display: flex;
      flex-direction: column;
      text-align: left;
      box-shadow: 0 10px 25px rgba(0,0,0,0.05);

      .tag-title {
        font-family: var(--font-serif);
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--color-burgundy);
      }

      .tag-details {
        font-family: var(--font-sans);
        font-size: 0.6rem;
        letter-spacing: 0.1em;
        color: var(--color-warm-gray);
      }

      &.tag-1 { top: 22%; left: 8%; }
      &.tag-2 { top: 20%; right: 8%; }
      &.tag-3 { bottom: 25%; left: 6%; }
      &.tag-4 { bottom: 22%; right: 7%; }
      &.tag-5 { bottom: 10%; left: 22%; }
      &.tag-6 { top: 12%; right: 24%; }
    }

    .hero__scroll-indicator {
      position: absolute;
      bottom: 2.5rem;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      pointer-events: auto;

      @media (max-width: 768px) {
        bottom: 1.25rem;
      }
    }

    .hero__scroll-text {
      font-family: var(--font-sans);
      font-size: 0.6rem;
      letter-spacing: 0.3em;
      text-transform: uppercase;
      color: var(--color-warm-gray);
    }

    .hero__scroll-arrow {
      color: var(--color-champagne);
      animation: scrollBounce 2s ease-in-out infinite;
    }

    @keyframes scrollBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(8px); }
    }
  `],
})
export class Hero3dComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('heroCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('heroSection') sectionRef!: ElementRef;
  @ViewChild('heroContent') contentRef!: ElementRef;
  @ViewChild('eyebrow') eyebrowRef!: ElementRef;
  @ViewChild('titleLine1') titleLine1Ref!: ElementRef;
  @ViewChild('titleLine2') titleLine2Ref!: ElementRef;
  @ViewChild('subtitle') subtitleRef!: ElementRef;
  @ViewChild('buttons') buttonsRef!: ElementRef;
  @ViewChild('scrollIndicator') scrollIndicatorRef!: ElementRef;

  webglAvailable = true;
  isMobile = false;
  photoConfigs = FLOATING_WEDDING_PHOTOS;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private floatingPhotos: FloatingPhoto[] = [];
  private dustParticles!: ParticleSystem;
  private petalParticles!: ParticleSystem;
  private cameraController!: CameraController;
  private animationId: number | null = null;
  private clock = new THREE.Clock();
  private mouseX = 0;
  private mouseY = 0;

  constructor(
    private ngZone: NgZone,
    private responsiveService: ResponsiveService
  ) { }

  ngOnInit(): void {
    this.isMobile = this.responsiveService.current.isMobile;
    this.webglAvailable = this.responsiveService.current.webglAvailable;
  }

  ngAfterViewInit(): void {
    if (this.webglAvailable) {
      this.initThreeScene();
    }
    this.initAnimations();
  }

  private initThreeScene(): void {
    this.ngZone.runOutsideAngular(() => {
      const canvas = this.canvasRef.nativeElement;
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;

      this.scene = new THREE.Scene();

      // Perspective Camera setup with dedicated mobile parameters
      if (width <= 768) {
        this.camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
        this.camera.position.set(0, 0, 10);
      } else {
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        this.camera.position.set(0, 0, 6.5);
      }

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !this.isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(width, height);
      this.renderer.setClearColor(0x000000, 0);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xFFFBF5, 0.95);
      this.scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xFFF5E6, 0.6);
      directionalLight.position.set(5, 5, 5);
      this.scene.add(directionalLight);

      // Camera Controller
      this.cameraController = new CameraController({
        camera: this.camera,
        maxMovementX: this.isMobile ? 0 : 0.4,
        maxMovementY: this.isMobile ? 0 : 0.25,
        smoothFactor: 0.04,
        scrollDepth: 3,
        enabled: !this.isMobile,
      });

      this.createFloatingPhotos();
      this.createParticles();
      this.startAnimationLoop();
    });
  }

  private createFloatingPhotos(): void {
    const width = window.innerWidth;
    const isMobileLayout = width <= 768;

    // Use 4 floating photos for mobile framing, 6 for desktop
    const activeConfigs = isMobileLayout ? this.photoConfigs.slice(0, 4) : this.photoConfigs;

    activeConfigs.forEach((config) => {
      // Calculate responsive mobile positions inside camera frustum
      let pos = config.position;
      let rot = config.rotation;
      let scale = config.scale;

      if (isMobileLayout) {
        scale = config.mobileScale ?? 1.0;
        rot = config.mobileRotation ?? config.rotation;

        // Dynamic adjustment based on screen width
        const baseMobilePos = config.mobilePosition ?? config.position;
        let xFactor = 1.0;
        let yFactor = 1.0;

        if (width <= 400) {
          xFactor = 0.85; // Slightly closer horizontally for very small mobile screens
          yFactor = 1.05; // Slightly spread vertically
          scale *= 0.88; // Slightly smaller scale for sub-400px
        } else if (width <= 480) {
          xFactor = 0.92;
          scale *= 0.95;
        }

        pos = {
          x: baseMobilePos.x * xFactor,
          y: baseMobilePos.y * yFactor,
          z: baseMobilePos.z,
        };
      }

      const photo = new FloatingPhoto({
        textureUrl: config.src,
        position: new THREE.Vector3(pos.x, pos.y, pos.z),
        rotation: new THREE.Euler(rot.x, rot.y, rot.z),
        scale: scale,
        parallaxIntensity: isMobileLayout ? 0 : config.parallaxIntensity,
        floatSpeed: 0.6 + Math.random() * 0.4,
        floatAmplitude: isMobileLayout ? 0.08 : 0.1,
        depth: config.depth,
        title: config.title,
        details: config.details,
      });

      this.floatingPhotos.push(photo);
      this.scene.add(photo.mesh);
    });
  }

  private createParticles(): void {
    const particleCount = this.isMobile ? 25 : 65;

    this.dustParticles = new ParticleSystem({
      count: particleCount,
      color: 0xC9A96E,
      size: 0.02,
      spread: new THREE.Vector3(12, 8, 6),
      speed: 0.2,
      opacity: 0.35,
      type: 'dust',
    });
    this.scene.add(this.dustParticles.points);

    if (!this.isMobile) {
      this.petalParticles = new ParticleSystem({
        count: 20,
        color: 0xE8DED0,
        size: 0.035,
        spread: new THREE.Vector3(10, 7, 4),
        speed: 0.15,
        opacity: 0.25,
        type: 'petal',
      });
      this.scene.add(this.petalParticles.points);
    }
  }

  private startAnimationLoop(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      const delta = this.clock.getDelta();
      const time = this.clock.getElapsedTime();

      this.cameraController.update(time, delta);

      this.floatingPhotos.forEach((photo) => {
        photo.updateMouse(this.mouseX, this.mouseY);
        photo.update(time, delta);
      });

      this.dustParticles.update(time, delta);
      if (this.petalParticles) {
        this.petalParticles.update(time, delta);
      }

      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  private initAnimations(): void {
    const tl = gsap.timeline({ delay: 0.4 });

    if (!this.responsiveService.current.reducedMotion) {
      tl.from(this.eyebrowRef?.nativeElement, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      })
        .from(this.titleLine1Ref?.nativeElement, {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
        }, '-=0.4')
        .from(this.titleLine2Ref?.nativeElement, {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
        }, '-=0.7')
        .from(this.subtitleRef?.nativeElement, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
        }, '-=0.5')
        .from(this.buttonsRef?.nativeElement, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
        }, '-=0.4')
        .from(this.scrollIndicatorRef?.nativeElement, {
          opacity: 0,
          duration: 1,
          ease: 'power2.out',
        }, '-=0.2');
    }

    ScrollTrigger.create({
      trigger: this.sectionRef?.nativeElement,
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;

        if (this.contentRef?.nativeElement) {
          gsap.set(this.contentRef.nativeElement, {
            y: -progress * 150,
            opacity: 1 - progress * 1.5,
          });
        }

        if (this.cameraController) {
          this.cameraController.setScrollProgress(progress);
        }

        this.floatingPhotos.forEach((photo) => photo.setScrollProgress(progress));

        if (this.dustParticles) {
          this.dustParticles.setOpacity(0.35 * (1 - progress));
        }
        if (this.petalParticles) {
          this.petalParticles.setOpacity(0.25 * (1 - progress));
        }
      },
    });
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isMobile) return;
    this.mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

    if (this.cameraController) {
      this.cameraController.updateMouse(this.mouseX, this.mouseY);
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.renderer || !this.camera) return;
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    // Check breakpoint change and update camera FOV / position
    if (width <= 768) {
      this.camera.fov = 55;
      this.camera.position.set(0, 0, 10);
    } else {
      this.camera.fov = 45;
      this.camera.position.set(0, 0, 6.5);
    }

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  ngOnDestroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }

    this.floatingPhotos.forEach((photo) => photo.dispose());
    this.dustParticles?.dispose();
    this.petalParticles?.dispose();
    this.cameraController?.dispose();

    if (this.renderer) {
      this.renderer.dispose();
    }

    ScrollTrigger.getAll().forEach((st) => st.kill());
  }
}
