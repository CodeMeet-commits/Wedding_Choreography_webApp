import { Injectable, NgZone, OnDestroy } from '@angular/core';
import * as THREE from 'three';

@Injectable({ providedIn: 'root' })
export class ThreeSceneService implements OnDestroy {
  private renderer!: THREE.WebGLRenderer;
  private scenes: Map<string, {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    animationCallbacks: ((time: number, delta: number) => void)[];
  }> = new Map();
  private animationId: number | null = null;
  private clock = new THREE.Clock();
  private isRunning = false;
  private canvases: Map<string, HTMLCanvasElement> = new Map();

  constructor(private ngZone: NgZone) {}

  get webglAvailable(): boolean {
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

  get maxPixelRatio(): number {
    return Math.min(window.devicePixelRatio, 2);
  }

  get isMobile(): boolean {
    return window.innerWidth < 768;
  }

  get isTablet(): boolean {
    return window.innerWidth >= 768 && window.innerWidth < 1024;
  }

  initScene(
    id: string,
    canvas: HTMLCanvasElement,
    options: {
      fov?: number;
      near?: number;
      far?: number;
      clearColor?: string;
      clearAlpha?: number;
      antialias?: boolean;
    } = {}
  ): { scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer } {
    const {
      fov = 60,
      near = 0.1,
      far = 1000,
      clearColor = '#F7F3EC',
      clearAlpha = 0,
      antialias = !this.isMobile,
    } = options;

    // Create renderer (shared or per-canvas)
    if (!this.renderer) {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(this.maxPixelRatio);
      this.renderer.setClearColor(new THREE.Color(clearColor), clearAlpha);
      this.renderer.shadowMap.enabled = !this.isMobile;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;
    }

    // For multiple scenes we need separate renderers
    let renderer = this.renderer;
    if (this.canvases.size > 0 && !this.canvases.has(id)) {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(this.maxPixelRatio);
      renderer.setClearColor(new THREE.Color(clearColor), clearAlpha);
      renderer.shadowMap.enabled = !this.isMobile;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
    }

    this.canvases.set(id, canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      fov,
      canvas.clientWidth / canvas.clientHeight,
      near,
      far
    );

    renderer.setSize(canvas.clientWidth, canvas.clientHeight);

    this.scenes.set(id, { scene, camera, animationCallbacks: [] });

    if (!this.isRunning) {
      this.startLoop();
    }

    return { scene, camera, renderer };
  }

  addAnimationCallback(id: string, callback: (time: number, delta: number) => void): void {
    const entry = this.scenes.get(id);
    if (entry) {
      entry.animationCallbacks.push(callback);
    }
  }

  removeAnimationCallback(id: string, callback: (time: number, delta: number) => void): void {
    const entry = this.scenes.get(id);
    if (entry) {
      entry.animationCallbacks = entry.animationCallbacks.filter(cb => cb !== callback);
    }
  }

  resize(id: string, width: number, height: number): void {
    const entry = this.scenes.get(id);
    if (entry) {
      entry.camera.aspect = width / height;
      entry.camera.updateProjectionMatrix();
    }
    const canvas = this.canvases.get(id);
    if (canvas) {
      // Find the renderer for this canvas
      if (this.renderer.domElement === canvas) {
        this.renderer.setSize(width, height);
      }
    }
  }

  private startLoop(): void {
    this.isRunning = true;
    this.ngZone.runOutsideAngular(() => {
      const animate = () => {
        this.animationId = requestAnimationFrame(animate);
        const delta = this.clock.getDelta();
        const time = this.clock.getElapsedTime();

        this.scenes.forEach((entry, id) => {
          entry.animationCallbacks.forEach(cb => cb(time, delta));
          const canvas = this.canvases.get(id);
          if (canvas) {
            // Find the correct renderer
            if (this.renderer.domElement === canvas) {
              this.renderer.render(entry.scene, entry.camera);
            }
          }
        });
      };
      animate();
    });
  }

  disposeScene(id: string): void {
    const entry = this.scenes.get(id);
    if (entry) {
      entry.scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(m => {
              this.disposeMaterial(m);
            });
          } else if (object.material) {
            this.disposeMaterial(object.material);
          }
        }
        if (object instanceof THREE.Points) {
          object.geometry?.dispose();
          if (object.material instanceof THREE.Material) {
            this.disposeMaterial(object.material);
          }
        }
      });
      entry.scene.clear();
      entry.animationCallbacks = [];
      this.scenes.delete(id);
      this.canvases.delete(id);
    }

    if (this.scenes.size === 0) {
      this.stopLoop();
    }
  }

  private disposeMaterial(material: THREE.Material): void {
    const mat = material as any;
    if (mat.map) mat.map.dispose();
    if (mat.normalMap) mat.normalMap.dispose();
    if (mat.roughnessMap) mat.roughnessMap.dispose();
    if (mat.metalnessMap) mat.metalnessMap.dispose();
    if (mat.emissiveMap) mat.emissiveMap.dispose();
    if (mat.envMap) mat.envMap.dispose();
    material.dispose();
  }

  private stopLoop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    this.isRunning = false;
  }

  ngOnDestroy(): void {
    this.stopLoop();
    this.scenes.forEach((_, id) => this.disposeScene(id));
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
