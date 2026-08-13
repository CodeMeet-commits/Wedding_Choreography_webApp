import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, fromEvent, Observable, Subject } from 'rxjs';
import { debounceTime, map, takeUntil } from 'rxjs/operators';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export interface DeviceCapabilities {
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  webglAvailable: boolean;
  reducedMotion: boolean;
  pixelRatio: number;
  isLowEnd: boolean;
}

@Injectable({ providedIn: 'root' })
export class ResponsiveService implements OnDestroy {
  private destroy$ = new Subject<void>();
  private capabilities$ = new BehaviorSubject<DeviceCapabilities>(this.detectCapabilities());

  constructor() {
    fromEvent(window, 'resize')
      .pipe(
        debounceTime(200),
        map(() => this.detectCapabilities()),
        takeUntil(this.destroy$)
      )
      .subscribe(caps => this.capabilities$.next(caps));

    // Listen for reduced motion changes
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addEventListener('change', () => {
      this.capabilities$.next(this.detectCapabilities());
    });
  }

  get current(): DeviceCapabilities {
    return this.capabilities$.value;
  }

  get changes(): Observable<DeviceCapabilities> {
    return this.capabilities$.asObservable();
  }

  private detectCapabilities(): DeviceCapabilities {
    const width = window.innerWidth;
    const breakpoint: Breakpoint = width < 768 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop';

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const webglAvailable = this.checkWebGL();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixelRatio = Math.min(window.devicePixelRatio, 2);

    // Low-end device detection heuristic
    const isLowEnd = (navigator as any).deviceMemory
      ? (navigator as any).deviceMemory < 4
      : (navigator.hardwareConcurrency ? navigator.hardwareConcurrency < 4 : false);

    return {
      breakpoint,
      isMobile: breakpoint === 'mobile',
      isTablet: breakpoint === 'tablet',
      isDesktop: breakpoint === 'desktop',
      isTouch,
      webglAvailable,
      reducedMotion,
      pixelRatio,
      isLowEnd,
    };
  }

  private checkWebGL(): boolean {
    try {
      const canvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
    } catch {
      return false;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
