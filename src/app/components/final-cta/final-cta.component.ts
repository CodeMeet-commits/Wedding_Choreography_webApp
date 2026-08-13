import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { MagneticButtonComponent } from '../../shared/magnetic-button/magnetic-button.component';
import { AnimationService } from '../../core/services/animation.service';
import { ResponsiveService } from '../../core/services/responsive.service';
import { GoldRing } from '../../core/three/gold-ring';
import { ParticleSystem } from '../../core/three/particle-system';

@Component({
  selector: 'app-final-cta',
  standalone: true,
  imports: [CommonModule, MagneticButtonComponent],
  template: `
    <section class="final-cta" id="contact">
      <!-- Three.js Canvas -->
      <canvas
        class="final-cta__canvas"
        #ctaCanvas
        aria-hidden="true"
      ></canvas>

      <!-- Content -->
      <div class="final-cta__content">
        <div class="final-cta__inner reveal-up" #ctaInner>
          <h2 class="final-cta__heading">
            YOUR WEDDING.<br>
            YOUR STORY.<br>
            YOUR MOMENT.
          </h2>
          <p class="final-cta__slogan">
            Dance Every Moment.<br>
            Treasure Every Memory.
          </p>
          <app-magnetic-button variant="ivory" ariaLabel="Plan your wedding dance">
            PLAN YOUR WEDDING DANCE →
          </app-magnetic-button>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .final-cta {
      position: relative;
      padding: clamp(6rem, 15vh, 12rem) 0;
      background: var(--color-burgundy);
      overflow: hidden;
    }

    .final-cta__canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
    }

    .final-cta__content {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 0 clamp(1.5rem, 4vw, 4rem);
    }

    .final-cta__inner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2rem;
    }

    .final-cta__heading {
      font-family: var(--font-serif);
      font-size: clamp(2rem, 5vw, 4rem);
      font-weight: 300;
      line-height: 1.15;
      color: var(--color-ivory);
      letter-spacing: -0.01em;
    }

    .final-cta__slogan {
      font-family: var(--font-serif);
      font-size: clamp(1.1rem, 2vw, 1.4rem);
      font-style: italic;
      line-height: 1.5;
      color: var(--color-champagne);
    }
  `],
})
export class FinalCtaComponent implements AfterViewInit, OnDestroy {
  @ViewChild('ctaCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('ctaInner') ctaInner!: ElementRef;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private goldRing!: GoldRing;
  private particles!: ParticleSystem;
  private animationId: number | null = null;
  private clock = new THREE.Clock();

  constructor(
    private ngZone: NgZone,
    private animationService: AnimationService,
    private responsiveService: ResponsiveService
  ) {}

  ngAfterViewInit(): void {
    if (this.responsiveService.current.webglAvailable) {
      this.initScene();
    }

    this.animationService.revealOnScroll(this.ctaInner.nativeElement, {
      type: 'fadeUp',
      duration: 1,
      start: 'top 80%',
    });
  }

  private initScene(): void {
    this.ngZone.runOutsideAngular(() => {
      const canvas = this.canvasRef.nativeElement;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const isMobile = this.responsiveService.current.isMobile;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
      this.camera.position.set(0, 0, 6);

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        alpha: true,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(width, height);
      this.renderer.setClearColor(0x000000, 0);

      // Lighting
      const ambient = new THREE.AmbientLight(0x4A1725, 0.5);
      this.scene.add(ambient);

      const directional = new THREE.DirectionalLight(0xC9A96E, 0.8);
      directional.position.set(3, 3, 5);
      this.scene.add(directional);

      // Gold Ring
      this.goldRing = new GoldRing({
        radius: isMobile ? 1.8 : 2.5,
        tube: 0.03,
        metalness: 0.9,
        roughness: 0.15,
        rotationSpeed: 0.12,
      });
      this.scene.add(this.goldRing.mesh);

      // Champagne particles
      this.particles = new ParticleSystem({
        count: isMobile ? 20 : 50,
        color: 0xC9A96E,
        size: 0.015,
        spread: new THREE.Vector3(8, 6, 4),
        speed: 0.15,
        opacity: 0.15,
        type: 'dust',
      });
      this.scene.add(this.particles.points);

      // Animate
      const animate = () => {
        this.animationId = requestAnimationFrame(animate);
        const time = this.clock.getElapsedTime();
        const delta = this.clock.getDelta();

        this.goldRing.update(time, delta);
        this.particles.update(time, delta);

        this.renderer.render(this.scene, this.camera);
      };
      animate();

      // Resize
      window.addEventListener('resize', this.onResize);
    });
  }

  private onResize = (): void => {
    if (!this.renderer || !this.camera) return;
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  ngOnDestroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.goldRing?.dispose();
    this.particles?.dispose();
    this.renderer?.dispose();
    window.removeEventListener('resize', this.onResize);
  }
}
