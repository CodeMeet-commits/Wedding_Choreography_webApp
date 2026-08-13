import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NavbarComponent } from './components/navbar/navbar.component';
import { Hero3dComponent } from './components/hero-3d/hero-3d.component';
import { IntroComponent } from './components/intro/intro.component';
import { ServicesComponent } from './components/services/services.component';
import { WeddingJourneyComponent } from './components/wedding-journey/wedding-journey.component';
import { WeddingsGalleryComponent } from './components/weddings-gallery/weddings-gallery.component';
import { FeaturedVideoComponent } from './components/featured-video/featured-video.component';
import { TestimonialsComponent } from './components/testimonials/testimonials.component';
import { SocialGalleryComponent } from './components/social-gallery/social-gallery.component';
import { FinalCtaComponent } from './components/final-cta/final-cta.component';
import { FooterComponent } from './components/footer/footer.component';
import { CustomCursorComponent } from './shared/custom-cursor/custom-cursor.component';

import { SmoothScrollService } from './core/services/smooth-scroll.service';
import { AnimationService } from './core/services/animation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    Hero3dComponent,
    IntroComponent,
    ServicesComponent,
    WeddingJourneyComponent,
    WeddingsGalleryComponent,
    FeaturedVideoComponent,
    TestimonialsComponent,
    SocialGalleryComponent,
    FinalCtaComponent,
    FooterComponent,
    CustomCursorComponent,
  ],
  template: `
    <!-- Custom Cursor -->
    <app-custom-cursor></app-custom-cursor>

    <!-- Navigation -->
    <app-navbar></app-navbar>

    <!-- Main Content -->
    <main>
      <!-- 1. Hero -->
      <app-hero-3d></app-hero-3d>

      <!-- 2. Introduction / About -->
      <app-intro></app-intro>

      <!-- 3. Services -->
      <app-services></app-services>

      <!-- 4. Wedding Journey -->
      <app-wedding-journey></app-wedding-journey>

      <!-- 5. Real Weddings Gallery -->
      <app-weddings-gallery></app-weddings-gallery>

      <!-- 6. Featured Video -->
      <app-featured-video></app-featured-video>

      <!-- 7. Testimonials -->
      <app-testimonials></app-testimonials>

      <!-- 8. Social Gallery -->
      <app-social-gallery></app-social-gallery>

      <!-- 9. Final CTA -->
      <app-final-cta></app-final-cta>
    </main>

    <!-- Footer -->
    <app-footer></app-footer>
  `,
  styles: [`
    main {
      position: relative;
      z-index: 1;
    }
  `],
})
export class AppComponent implements OnInit, OnDestroy {
  constructor(
    private smoothScrollService: SmoothScrollService,
    private animationService: AnimationService
  ) {}

  ngOnInit(): void {
    // Initialize smooth scrolling
    this.smoothScrollService.init();
  }

  ngOnDestroy(): void {
    this.animationService.killAll();
  }
}
