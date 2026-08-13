import { Injectable } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface AnimationPreset {
  from: gsap.TweenVars;
  to: gsap.TweenVars;
  scrollTrigger?: ScrollTrigger.Vars;
}

@Injectable({ providedIn: 'root' })
export class AnimationService {
  private prefersReducedMotion = false;

  constructor() {
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.prefersReducedMotion = e.matches;
    });
  }

  get reducedMotion(): boolean {
    return this.prefersReducedMotion;
  }

  // Reveal elements on scroll
  revealOnScroll(
    elements: HTMLElement | HTMLElement[] | string,
    options: {
      type?: 'fadeUp' | 'fadeIn' | 'slideLeft' | 'slideRight' | 'scale';
      duration?: number;
      delay?: number;
      stagger?: number;
      start?: string;
      markers?: boolean;
    } = {}
  ): gsap.core.Tween {
    const {
      type = 'fadeUp',
      duration = 1,
      delay = 0,
      stagger = 0.1,
      start = 'top 85%',
      markers = false,
    } = options;

    if (this.prefersReducedMotion) {
      return gsap.set(elements, { opacity: 1, x: 0, y: 0, scale: 1 });
    }

    const fromVars = this.getFromVars(type);
    const toVars = this.getToVars(type);

    return gsap.fromTo(elements, fromVars, {
      ...toVars,
      duration,
      delay,
      stagger,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: typeof elements === 'string' ? elements : Array.isArray(elements) ? elements[0] : elements,
        start,
        toggleActions: 'play none none none',
        markers,
      },
    });
  }

  // Parallax effect on scroll
  parallax(
    element: HTMLElement | string,
    options: {
      speed?: number;
      direction?: 'vertical' | 'horizontal';
      start?: string;
      end?: string;
    } = {}
  ): gsap.core.Tween {
    const {
      speed = 50,
      direction = 'vertical',
      start = 'top bottom',
      end = 'bottom top',
    } = options;

    if (this.prefersReducedMotion) {
      return gsap.set(element, {});
    }

    const movement = direction === 'vertical' ? { y: speed } : { x: speed };

    return gsap.to(element, {
      ...movement,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start,
        end,
        scrub: 1,
      },
    });
  }

  // Text split reveal animation
  textReveal(
    element: HTMLElement,
    options: {
      duration?: number;
      stagger?: number;
      start?: string;
    } = {}
  ): gsap.core.Timeline {
    const {
      duration = 0.8,
      stagger = 0.05,
      start = 'top 85%',
    } = options;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start,
        toggleActions: 'play none none none',
      },
    });

    if (this.prefersReducedMotion) {
      tl.set(element, { opacity: 1 });
      return tl;
    }

    // Split text into words wrapped in spans
    const text = element.textContent || '';
    const words = text.split(' ');
    element.innerHTML = words
      .map(word => `<span class="overflow-hidden inline-block"><span class="word-reveal inline-block">${word}</span></span>`)
      .join(' ');

    const wordElements = element.querySelectorAll('.word-reveal');

    tl.from(wordElements, {
      y: '100%',
      opacity: 0,
      duration,
      stagger,
      ease: 'power3.out',
    });

    return tl;
  }

  // Image reveal with clip-path
  imageReveal(
    element: HTMLElement,
    options: {
      direction?: 'up' | 'down' | 'left' | 'right';
      duration?: number;
      start?: string;
    } = {}
  ): gsap.core.Tween {
    const {
      direction = 'up',
      duration = 1.2,
      start = 'top 80%',
    } = options;

    if (this.prefersReducedMotion) {
      return gsap.set(element, { clipPath: 'inset(0 0 0 0)' });
    }

    const clipPaths: Record<string, { from: string; to: string }> = {
      up: { from: 'inset(100% 0 0 0)', to: 'inset(0 0 0 0)' },
      down: { from: 'inset(0 0 100% 0)', to: 'inset(0 0 0 0)' },
      left: { from: 'inset(0 100% 0 0)', to: 'inset(0 0 0 0)' },
      right: { from: 'inset(0 0 0 100%)', to: 'inset(0 0 0 0)' },
    };

    const clip = clipPaths[direction];

    return gsap.fromTo(element,
      { clipPath: clip.from },
      {
        clipPath: clip.to,
        duration,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: element,
          start,
          toggleActions: 'play none none none',
        },
      }
    );
  }

  // Horizontal scroll section
  horizontalScroll(
    container: HTMLElement,
    scrollContainer: HTMLElement,
    options: {
      ease?: string;
      start?: string;
      end?: string;
    } = {}
  ): ScrollTrigger {
    const {
      ease = 'none',
    } = options;

    const totalWidth = scrollContainer.scrollWidth - window.innerWidth;

    gsap.to(scrollContainer, {
      x: -totalWidth,
      ease,
      scrollTrigger: {
        trigger: container,
        start: 'top top',
        end: `+=${totalWidth}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
      },
    });

    return ScrollTrigger.getAll()[ScrollTrigger.getAll().length - 1];
  }

  // Magnetic button effect
  magneticEffect(
    element: HTMLElement,
    options: { strength?: number; ease?: string } = {}
  ): { onMouseMove: (e: MouseEvent) => void; onMouseLeave: () => void } {
    const { strength = 0.3, ease = 'power3.out' } = options;

    const onMouseMove = (e: MouseEvent) => {
      if (this.prefersReducedMotion) return;
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(element, {
        x: x * strength,
        y: y * strength,
        duration: 0.4,
        ease,
      });
    };

    const onMouseLeave = () => {
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.5)',
      });
    };

    return { onMouseMove, onMouseLeave };
  }

  // 3D tilt effect for cards
  tiltEffect(
    element: HTMLElement,
    options: { maxTilt?: number; perspective?: number; scale?: number } = {}
  ): { onMouseMove: (e: MouseEvent) => void; onMouseLeave: () => void } {
    const { maxTilt = 10, perspective = 1000, scale = 1.02 } = options;

    element.style.perspective = `${perspective}px`;
    element.style.transformStyle = 'preserve-3d';

    const onMouseMove = (e: MouseEvent) => {
      if (this.prefersReducedMotion) return;
      const rect = element.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      gsap.to(element, {
        rotateX: -y * maxTilt,
        rotateY: x * maxTilt,
        scale,
        duration: 0.4,
        ease: 'power2.out',
      });
    };

    const onMouseLeave = () => {
      gsap.to(element, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.6,
        ease: 'power2.out',
      });
    };

    return { onMouseMove, onMouseLeave };
  }

  private getFromVars(type: string): gsap.TweenVars {
    switch (type) {
      case 'fadeUp': return { opacity: 0, y: 60 };
      case 'fadeIn': return { opacity: 0 };
      case 'slideLeft': return { opacity: 0, x: -60 };
      case 'slideRight': return { opacity: 0, x: 60 };
      case 'scale': return { opacity: 0, scale: 0.9 };
      default: return { opacity: 0, y: 60 };
    }
  }

  private getToVars(type: string): gsap.TweenVars {
    switch (type) {
      case 'fadeUp': return { opacity: 1, y: 0 };
      case 'fadeIn': return { opacity: 1 };
      case 'slideLeft': return { opacity: 1, x: 0 };
      case 'slideRight': return { opacity: 1, x: 0 };
      case 'scale': return { opacity: 1, scale: 1 };
      default: return { opacity: 1, y: 0 };
    }
  }

  // Cleanup all ScrollTriggers
  killAll(): void {
    ScrollTrigger.getAll().forEach(st => st.kill());
  }

  refresh(): void {
    ScrollTrigger.refresh();
  }
}
