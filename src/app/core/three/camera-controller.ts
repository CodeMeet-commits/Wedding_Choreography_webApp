import * as THREE from 'three';

export interface CameraControllerOptions {
  camera: THREE.PerspectiveCamera;
  maxMovementX?: number;
  maxMovementY?: number;
  smoothFactor?: number;
  scrollDepth?: number;
  enabled?: boolean;
}

export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private targetX = 0;
  private targetY = 0;
  private currentX = 0;
  private currentY = 0;
  private mouseX = 0;
  private mouseY = 0;
  private scrollProgress = 0;
  private maxMovementX: number;
  private maxMovementY: number;
  private smoothFactor: number;
  private scrollDepth: number;
  private originalZ: number;
  private enabled: boolean;

  constructor(options: CameraControllerOptions) {
    this.camera = options.camera;
    this.maxMovementX = options.maxMovementX ?? 0.5;
    this.maxMovementY = options.maxMovementY ?? 0.3;
    this.smoothFactor = options.smoothFactor ?? 0.05;
    this.scrollDepth = options.scrollDepth ?? 3;
    this.originalZ = this.camera.position.z;
    this.enabled = options.enabled ?? true;
  }

  updateMouse(normalizedX: number, normalizedY: number): void {
    if (!this.enabled) return;
    this.mouseX = normalizedX; // -1 to 1
    this.mouseY = normalizedY; // -1 to 1
  }

  setScrollProgress(progress: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  update(_time: number, _delta: number): void {
    if (!this.enabled) return;

    // Calculate target based on mouse
    this.targetX = this.mouseX * this.maxMovementX;
    this.targetY = this.mouseY * this.maxMovementY;

    // Smooth lerp
    this.currentX += (this.targetX - this.currentX) * this.smoothFactor;
    this.currentY += (this.targetY - this.currentY) * this.smoothFactor;

    // Apply to camera
    this.camera.position.x = this.currentX;
    this.camera.position.y = this.currentY;

    // Scroll-based depth
    this.camera.position.z = this.originalZ - this.scrollProgress * this.scrollDepth;

    // Subtle look-at offset
    this.camera.lookAt(
      this.currentX * 0.3,
      this.currentY * 0.3,
      0
    );
  }

  dispose(): void {
    // No resources to dispose
  }
}
