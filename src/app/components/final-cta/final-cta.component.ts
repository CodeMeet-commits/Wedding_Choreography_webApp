import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as THREE from 'three';
import { MagneticButtonComponent } from '../../shared/magnetic-button/magnetic-button.component';
import { AnimationService } from '../../core/services/animation.service';
import { ResponsiveService } from '../../core/services/responsive.service';
import { GoldRing } from '../../core/three/gold-ring';
import { ParticleSystem } from '../../core/three/particle-system';

@Component({
  selector: 'app-final-cta',
  standalone: true,
  imports: [CommonModule, FormsModule, MagneticButtonComponent],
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
          <app-magnetic-button variant="ivory" ariaLabel="Plan your wedding dance" (buttonClick)="openQuotation()">
            PLAN YOUR WEDDING DANCE →
          </app-magnetic-button>
        </div>
      </div>
    </section>

    <!-- Quotation Modal -->
    <div
      class="quote-modal"
      [class.open]="isQuoteOpen"
      (click)="closeQuotation()"
      role="dialog"
      aria-label="Plan your Wedding"
    >
      <div class="quote-modal__container" (click)="$event.stopPropagation()">
        <!-- Close button -->
        <button class="quote-modal__close" (click)="closeQuotation()" aria-label="Close">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <!-- Header -->
        <div class="quote-modal__header">
          <h3 class="quote-modal__title">PLAN YOUR WEDDING</h3>
          <p class="quote-modal__subtitle">Complete the form below and we will get back to you to confirm your Slot.</p>
        </div>

        <!-- Form -->
        <form class="quote-form" (ngSubmit)="submitForm()" #quoteForm="ngForm">
          <!-- Row 1: Name & Phone -->
          <div class="quote-form__row">
            <div class="quote-form__field">
              <label class="quote-form__label" for="qf-name">Your Name <span class="required">*</span></label>
              <input
                id="qf-name"
                type="text"
                class="quote-form__input"
                placeholder="Your full name"
                [(ngModel)]="form.name"
                name="name"
                required
              />
            </div>
            <div class="quote-form__field">
              <label class="quote-form__label" for="qf-phone">Phone Number <span class="required">*</span></label>
              <input
                id="qf-phone"
                type="tel"
                class="quote-form__input"
                placeholder="+91 XXXXXXXXXX"
                [(ngModel)]="form.phone"
                name="phone"
                required
              />
            </div>
          </div>

          <!-- Row 2: Email & Date -->
          <div class="quote-form__row">
            <div class="quote-form__field">
              <label class="quote-form__label" for="qf-email">Email Address</label>
              <input
                id="qf-email"
                type="email"
                class="quote-form__input"
                placeholder="your@email.com"
                [(ngModel)]="form.email"
                name="email"
              />
            </div>
            <div class="quote-form__field">
              <label class="quote-form__label" for="qf-date">Preferred Date <span class="required">*</span></label>
              <input
                id="qf-date"
                type="date"
                class="quote-form__input"
                [(ngModel)]="form.date"
                name="date"
                required
              />
            </div>
          </div>

          <!-- Row 3: Time & Service -->
          <div class="quote-form__row">
            <div class="quote-form__field">
              <label class="quote-form__label" for="qf-time">Preferred Time</label>
              <select
                id="qf-time"
                class="quote-form__input quote-form__select"
                [(ngModel)]="form.time"
                name="time"
              >
                <option value="" disabled>Select time slot</option>
                <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
                <option value="Night (8 PM - 10 PM)">Night (8 PM - 10 PM)</option>
              </select>
            </div>
            <div class="quote-form__field">
              <label class="quote-form__label" for="qf-service">Service Type <span class="required">*</span></label>
              <select
                id="qf-service"
                class="quote-form__input quote-form__select"
                [(ngModel)]="form.service"
                name="service"
                required
              >
                <option value="" disabled>Select service</option>
                <option value="Couple Choreography">Couple Choreography</option>
                <option value="Sangeet Choreography">Sangeet Choreography</option>
                <option value="Family Performance">Family Performance</option>
                <option value="Bridesmaids Performance">Bridesmaids Performance</option>
                <option value="Groom & Friends">Groom & Friends</option>
                <option value="Full Wedding Choreography">Full Wedding Choreography</option>
              </select>
            </div>
          </div>

          <!-- Row 4: Message -->
          <div class="quote-form__field quote-form__field--full">
            <label class="quote-form__label" for="qf-message">Message / Additional Details</label>
            <textarea
              id="qf-message"
              class="quote-form__input quote-form__textarea"
              placeholder="Tell us about your wedding — the vibe, the songs you love, the people performing..."
              [(ngModel)]="form.message"
              name="message"
              rows="4"
            ></textarea>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            class="quote-form__submit"
            [disabled]="!quoteForm.valid"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492l4.574-1.47A11.94 11.94 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818c-2.168 0-4.2-.6-5.938-1.637l-.425-.253-2.716.873.876-2.65-.278-.44A9.786 9.786 0 012.182 12c0-5.422 4.396-9.818 9.818-9.818S21.818 6.578 21.818 12s-4.396 9.818-9.818 9.818z"/>
            </svg>
            Confirm
          </button>
        </form>
      </div>
    </div>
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

    /* ─── Quotation Modal ─── */
    .quote-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(8px);
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);
      cursor: pointer;
      padding: 1.5rem;

      &.open {
        opacity: 1;
        pointer-events: all;
      }
    }

    .quote-modal__container {
      position: relative;
      width: 100%;
      max-width: 720px;
      max-height: 90vh;
      overflow-y: auto;
      background: #fff;
      border-radius: 12px;
      padding: clamp(2rem, 4vw, 3rem);
      cursor: default;
      transform: translateY(30px) scale(0.96);
      transition: transform 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);
      border-left: 5px solid var(--color-champagne, #c9a96e);

      .open & {
        transform: translateY(0) scale(1);
      }

      /* Scrollbar styling */
      &::-webkit-scrollbar {
        width: 4px;
      }
      &::-webkit-scrollbar-thumb {
        background: rgba(201, 169, 110, 0.4);
        border-radius: 2px;
      }
      &::-webkit-scrollbar-track {
        background: transparent;
      }
    }

    .quote-modal__close {
      position: absolute;
      top: 1rem;
      right: 1rem;
      color: rgba(0, 0, 0, 0.35);
      cursor: pointer;
      background: none;
      border: none;
      padding: 0.5rem;
      z-index: 10;
      transition: all 0.3s;

      &:hover {
        color: var(--color-burgundy, #4a1725);
        transform: rotate(90deg);
      }
    }

    .quote-modal__header {
      margin-bottom: 1.75rem;
    }

    .quote-modal__title {
      font-family: var(--font-serif, Georgia, serif);
      font-size: clamp(1.4rem, 3vw, 1.85rem);
      font-weight: 600;
      color: #1a1a2e;
      margin: 0 0 0.5rem;
    }

    .quote-modal__subtitle {
      font-family: var(--font-sans, sans-serif);
      font-size: 0.9rem;
      color: #6b7280;
      line-height: 1.5;
      margin: 0;
    }

    /* ─── Form ─── */
    .quote-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .quote-form__row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;

      @media (max-width: 560px) {
        grid-template-columns: 1fr;
      }
    }

    .quote-form__field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
    }

    .quote-form__field--full {
      grid-column: 1 / -1;
    }

    .quote-form__label {
      font-family: var(--font-sans, sans-serif);
      font-size: 0.82rem;
      font-weight: 600;
      color: #1a1a2e;
      letter-spacing: 0.01em;

      .required {
        color: #e74c3c;
      }
    }

    .quote-form__input {
      width: 100%;
      padding: 0.7rem 0.9rem;
      font-family: var(--font-sans, sans-serif);
      font-size: 0.9rem;
      color: #1a1a2e;
      background: #f8f9fc;
      border: 1px solid #e2e5eb;
      border-radius: 8px;
      outline: none;
      transition: all 0.25s;
      box-sizing: border-box;

      &::placeholder {
        color: #9ca3af;
      }

      &:focus {
        border-color: var(--color-champagne, #c9a96e);
        box-shadow: 0 0 0 3px rgba(201, 169, 110, 0.15);
        background: #fff;
      }
    }

    .quote-form__select {
      appearance: none;
      -webkit-appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.9rem center;
      padding-right: 2.5rem;
      cursor: pointer;

      option {
        color: #1a1a2e;
      }
    }

    .quote-form__textarea {
      resize: vertical;
      min-height: 100px;
      line-height: 1.5;
    }

    .quote-form__submit {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
      width: 100%;
      padding: 0.9rem 1.5rem;
      font-family: var(--font-sans, sans-serif);
      font-size: 0.95rem;
      font-weight: 600;
      color: #fff;
      background: linear-gradient(135deg, #25d366 0%, #128c42 100%);
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
      margin-top: 0.5rem;

      svg {
        flex-shrink: 0;
      }

      &:hover:not(:disabled) {
        background: linear-gradient(135deg, #22c55e 0%, #0f7a37 100%);
        box-shadow: 0 6px 24px rgba(37, 211, 102, 0.3);
        transform: translateY(-1px);
      }

      &:active:not(:disabled) {
        transform: translateY(0);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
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

  isQuoteOpen = false;

  form = {
    name: '',
    phone: '',
    email: '',
    date: '',
    time: '',
    service: '',
    message: '',
  };

  constructor(
    private ngZone: NgZone,
    private animationService: AnimationService,
    private responsiveService: ResponsiveService
  ) { }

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

  openQuotation(): void {
    this.isQuoteOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeQuotation(): void {
    this.isQuoteOpen = false;
    document.body.style.overflow = '';
  }

  submitForm(): void {
    const lines = [
      `Hi Sangeet Sutra! 🎶`,
      ``,
      `I'd like to book a consultation.`,
      ``,
      `👤 *Name:* ${this.form.name}`,
      `📱 *Phone:* ${this.form.phone}`,
    ];

    if (this.form.email) {
      lines.push(`📧 *Email:* ${this.form.email}`);
    }

    lines.push(`📅 *Preferred Date:* ${this.form.date}`);

    if (this.form.time) {
      lines.push(`🕐 *Preferred Time:* ${this.form.time}`);
    }

    lines.push(`💃 *Service:* ${this.form.service}`);

    if (this.form.message) {
      lines.push(``, `💬 *Message:* ${this.form.message}`);
    }

    lines.push(``, `Thank you! 💍`);

    const message = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/918306530004?text=${message}`, '_blank');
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
