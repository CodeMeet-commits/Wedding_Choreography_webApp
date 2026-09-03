import { Component, OnInit, OnDestroy, HostListener, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { gsap } from 'gsap';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';
import { ResponsiveService } from '../../core/services/responsive.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav
      class="navbar"
      [class.scrolled]="isScrolled"
      [class.menu-open]="isMobileMenuOpen"
      #navbarEl
      role="navigation"
      aria-label="Main navigation"
    >
      <div class="navbar__inner">
        <!-- Logo -->
        <a class="navbar__logo" href="#" (click)="scrollToTop($event)" aria-label="Sangeet Sutra - Home">
          <img src="images/logo.png" alt="Sangeet Sutra Logo" class="navbar__logo-img" />
        </a>

        <!-- Desktop Navigation -->
        <div class="navbar__links" [class.hidden]="isMobile">
          <a
            *ngFor="let link of navLinks"
            class="navbar__link"
            [class.active]="activeSection === link.id"
            [href]="'#' + link.id"
            (click)="navigateTo($event, link.id)"
          >
            {{ link.label }}
          </a>
        </div>

        <!-- CTA Button -->
        <a
          class="navbar__cta"
          [class.hidden]="isMobile"
          href="#contact"
          (click)="navigateTo($event, 'contact')"
        >
          BOOK YOUR DATE
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </a>

        <!-- Mobile Hamburger -->
        <button
          class="navbar__hamburger"
          [class.hidden]="!isMobile"
          [class.open]="isMobileMenuOpen"
          (click)="toggleMobileMenu()"
          aria-label="Toggle navigation menu"
          [attr.aria-expanded]="isMobileMenuOpen"
        >
          <span class="line"></span>
          <span class="line"></span>
          <span class="line"></span>
        </button>
      </div>
    </nav>

    <!-- Mobile Menu Overlay -->
    <div
      class="mobile-menu"
      [class.open]="isMobileMenuOpen"
      role="dialog"
      aria-label="Navigation menu"
    >
      <div class="mobile-menu__content">
        <a
          *ngFor="let link of navLinks; let i = index"
          class="mobile-menu__link"
          [style.transition-delay]="(i * 0.08) + 's'"
          [href]="'#' + link.id"
          (click)="navigateToMobile($event, link.id)"
        >
          {{ link.label }}
        </a>
        <a
          class="mobile-menu__cta"
          href="#contact"
          (click)="navigateToMobile($event, 'contact')"
        >
          BOOK YOUR DATE →
        </a>
      </div>
    </div>
  `,
  styles: [`
    .navbar {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 1000;
      padding: 1.25rem 0;
      transition: all 0.6s cubic-bezier(0.25, 0.1, 0.25, 1);

      &.scrolled {
        background: rgba(247, 243, 236, 0.92);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        padding: 0.875rem 0;
        border-bottom: 1px solid rgba(232, 222, 208, 0.5);
      }

      &.menu-open {
        background: transparent;
        backdrop-filter: none;
      }
    }

    .navbar__inner {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 clamp(1.5rem, 4vw, 4rem);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

   .navbar__logo {
  position: relative;
  left: -100px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  }

   .navbar__logo-img {
  height: 120px;
  width: auto;
  display: block;
  object-fit: contain;
}

@media (max-width: 768px) {
  .navbar__logo {
    left: -10px;
  }

  .navbar__logo-img {
    height: 55px;
  }
}
    .navbar__links {
      display: flex;
      align-items: center;
      gap: 2.5rem;

      &.hidden { display: none; }
    }

    .navbar__link {
      font-family: var(--font-sans);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--color-charcoal);
      text-decoration: none;
      position: relative;
      padding: 0.25rem 0;
      transition: color 0.3s;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0;
        height: 1px;
        background: var(--color-champagne);
        transition: width 0.4s cubic-bezier(0.25, 0.1, 0.25, 1);
      }

      &:hover::after,
      &.active::after {
        width: 100%;
      }

      &:hover, &.active {
        color: var(--color-burgundy);
      }
    }

    .navbar__cta {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-family: var(--font-sans);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--color-ivory);
      background: var(--color-burgundy);
      padding: 0.75rem 1.5rem;
      text-decoration: none;
      transition: all 0.4s ease;

      &:hover {
        background: var(--color-burgundy-light);
        box-shadow: 0 4px 20px rgba(74, 23, 37, 0.25);
      }

      &.hidden { display: none; }

      svg {
        transition: transform 0.3s;
      }

      &:hover svg {
        transform: translateX(3px);
      }
    }

    /* Hamburger */
    .navbar__hamburger {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      width: 32px;
      height: 32px;
      gap: 5px;
      z-index: 1001;
      background: none;
      border: none;
      cursor: pointer;

      &.hidden { display: none; }

      .line {
        width: 24px;
        height: 1.5px;
        background: var(--color-charcoal);
        transition: all 0.4s cubic-bezier(0.25, 0.1, 0.25, 1);
        transform-origin: center;
      }

      &.open {
        .line:nth-child(1) {
          transform: rotate(45deg) translate(4px, 5px);
        }
        .line:nth-child(2) {
          opacity: 0;
          transform: scaleX(0);
        }
        .line:nth-child(3) {
          transform: rotate(-45deg) translate(4px, -5px);
        }
      }
    }

    /* Mobile Menu */
    .mobile-menu {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      background: var(--color-ivory);
      z-index: 999;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);

      &.open {
        opacity: 1;
        pointer-events: all;

        .mobile-menu__link {
          opacity: 1;
          transform: translateY(0);
        }

        .mobile-menu__cta {
          opacity: 1;
          transform: translateY(0);
        }
      }
    }

    .mobile-menu__content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .mobile-menu__link {
      font-family: var(--font-serif);
      font-size: 2rem;
      color: var(--color-charcoal);
      text-decoration: none;
      letter-spacing: 0.05em;
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.5s ease, transform 0.5s ease, color 0.3s;

      &:hover {
        color: var(--color-burgundy);
      }
    }

    .mobile-menu__cta {
      margin-top: 1.5rem;
      font-family: var(--font-sans);
      font-size: 0.8rem;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--color-ivory);
      background: var(--color-burgundy);
      padding: 1rem 2rem;
      text-decoration: none;
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.5s ease 0.5s, transform 0.5s ease 0.5s, background 0.3s;

      &:hover {
        background: var(--color-burgundy-light);
      }
    }
  `],
})
export class NavbarComponent implements OnInit, OnDestroy {
  isScrolled = false;
  isMobileMenuOpen = false;
  isMobile = false;
  activeSection = 'hero';

  navLinks = [
    { id: 'hero', label: 'HOME' },
    { id: 'about', label: 'ABOUT' },
    { id: 'services', label: 'EXPERIENCE' },
    { id: 'weddings', label: 'WEDDINGS' },
    { id: 'gallery', label: 'GALLERY' },
    { id: 'contact', label: 'CONTACT' },
  ];

  @ViewChild('navbarEl') navbarEl!: ElementRef;

  constructor(
    private scrollService: SmoothScrollService,
    private responsiveService: ResponsiveService
  ) { }

  ngOnInit(): void {
    this.isMobile = this.responsiveService.current.isMobile;
    this.responsiveService.changes.subscribe(caps => {
      this.isMobile = caps.isMobile;
      if (!caps.isMobile && this.isMobileMenuOpen) {
        this.isMobileMenuOpen = false;
      }
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 80;
    this.updateActiveSection();
  }

  private updateActiveSection(): void {
    const sections = this.navLinks.map(l => l.id);
    for (let i = sections.length - 1; i >= 0; i--) {
      const el = document.getElementById(sections[i]);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 200) {
          this.activeSection = sections[i];
          break;
        }
      }
    }
  }

  scrollToTop(event: Event): void {
    event.preventDefault();
    this.scrollService.scrollTo(0, { duration: 1.5 });
  }

  navigateTo(event: Event, sectionId: string): void {
    event.preventDefault();
    const el = document.getElementById(sectionId);
    if (el) {
      this.scrollService.scrollTo(el, { offset: -80, duration: 1.5 });
    }
  }

  navigateToMobile(event: Event, sectionId: string): void {
    event.preventDefault();
    this.isMobileMenuOpen = false;
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        this.scrollService.scrollTo(el, { offset: -80, duration: 1.5 });
      }
    }, 400);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (this.isMobileMenuOpen) {
      this.scrollService.stop();
    } else {
      this.scrollService.start();
    }
  }

  ngOnDestroy(): void { }
}
