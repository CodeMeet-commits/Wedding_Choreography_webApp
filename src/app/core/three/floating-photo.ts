import * as THREE from 'three';
import { gsap } from 'gsap';

export interface FloatingPhotoOptions {
  textureUrl: string;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale?: number;
  parallaxIntensity?: number;
  floatSpeed?: number;
  floatAmplitude?: number;
  depth?: number;
  title?: string;
  details?: string;
}

export class FloatingPhoto {
  mesh!: THREE.Group;
  plane!: THREE.Mesh;
  frame!: THREE.Mesh;
  isLoaded = false;
  aspectRatio = 1.33; // Default 4:3

  private targetPosition = new THREE.Vector3();
  private originalPosition = new THREE.Vector3();
  private parallaxIntensity: number;
  private floatSpeed: number;
  private floatAmplitude: number;
  private mouseX = 0;
  private mouseY = 0;
  private isHovered = false;

  constructor(public options: FloatingPhotoOptions) {
    this.parallaxIntensity = options.parallaxIntensity ?? 0.05;
    this.floatSpeed = options.floatSpeed ?? 1;
    this.floatAmplitude = options.floatAmplitude ?? 0.12;
    this.originalPosition.copy(options.position);
    this.targetPosition.copy(options.position);

    this.mesh = new THREE.Group();
    this.mesh.position.copy(options.position);
    this.mesh.rotation.copy(options.rotation);

    this.loadTexture();
  }

  private loadTexture(): void {
    const loader = new THREE.TextureLoader();
    const url = this.options.textureUrl;

    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;

        if (texture.image && texture.image.width && texture.image.height) {
          this.aspectRatio = texture.image.width / texture.image.height;
        }

        this.buildPhotoMesh(texture);
        this.isLoaded = true;
      },
      undefined,
      (error) => {
        console.error('Mobile/Desktop wedding photo failed:', url, error);
        // Fallback to jpeg if webp fails for any reason
        const fallbackUrl = url.endsWith('.webp') ? url.replace('.webp', '.jpg') : 'images/wedding-1.jpg';
        loader.load(
          fallbackUrl,
          (fallbackTexture) => {
            fallbackTexture.colorSpace = THREE.SRGBColorSpace;
            if (fallbackTexture.image && fallbackTexture.image.width && fallbackTexture.image.height) {
              this.aspectRatio = fallbackTexture.image.width / fallbackTexture.image.height;
            }
            this.buildPhotoMesh(fallbackTexture);
            this.isLoaded = true;
          },
          undefined,
          (err) => {
            console.error('Fallback photo failed:', fallbackUrl, err);
          }
        );
      }
    );
  }

  private buildPhotoMesh(texture: THREE.Texture): void {
    const baseScale = this.options.scale ?? 1.5;
    const height = baseScale;
    const width = height * this.aspectRatio;

    // Photo Plane with MeshBasicMaterial (crisp & fully bright)
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });

    this.plane = new THREE.Mesh(geometry, material);

    // Luxury Thin Champagne Gold Frame
    const frameThickness = 0.04;
    const frameGeometry = new THREE.PlaneGeometry(
      width + frameThickness * 2,
      height + frameThickness * 2
    );
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0xC9A96E,
      metalness: 0.8,
      roughness: 0.2,
      side: THREE.DoubleSide,
    });

    this.frame = new THREE.Mesh(frameGeometry, frameMaterial);
    this.frame.position.z = -0.005;

    this.mesh.add(this.plane);
    this.mesh.add(this.frame);
  }

  updateMouse(x: number, y: number): void {
    this.mouseX = x;
    this.mouseY = y;
  }

  update(time: number, _delta: number): void {
    if (!this.mesh || !this.isLoaded) return;

    // Gentle floating motion
    const floatY = Math.sin(time * this.floatSpeed) * this.floatAmplitude;
    const floatX = Math.cos(time * this.floatSpeed * 0.7) * (this.floatAmplitude * 0.5);

    // Mouse parallax
    const parallaxX = this.mouseX * this.parallaxIntensity;
    const parallaxY = this.mouseY * this.parallaxIntensity;

    this.targetPosition.set(
      this.originalPosition.x + floatX + parallaxX,
      this.originalPosition.y + floatY + parallaxY,
      this.originalPosition.z + (this.isHovered ? 0.4 : 0)
    );

    this.mesh.position.lerp(this.targetPosition, 0.05);

    // Subtle rotation based on mouse
    this.mesh.rotation.x = THREE.MathUtils.lerp(
      this.mesh.rotation.x,
      this.options.rotation.x + this.mouseY * 0.015,
      0.05
    );
    this.mesh.rotation.y = THREE.MathUtils.lerp(
      this.mesh.rotation.y,
      this.options.rotation.y + this.mouseX * 0.015,
      0.05
    );
  }

  setScrollProgress(progress: number): void {
    if (!this.mesh) return;
    const depth = this.options.depth ?? 1;
    this.mesh.position.z = this.originalPosition.z + progress * depth * 2;

    const planeMat = this.plane?.material as THREE.MeshBasicMaterial;
    if (planeMat) {
      planeMat.opacity = Math.max(0, 1 - progress * 1.4);
    }
  }

  onHover(): void {
    if (!this.mesh) return;
    this.isHovered = true;
    gsap.to(this.mesh.scale, { x: 1.06, y: 1.06, z: 1.06, duration: 0.4, ease: 'power2.out' });
  }

  onLeave(): void {
    if (!this.mesh) return;
    this.isHovered = false;
    gsap.to(this.mesh.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'power2.out' });
  }

  dispose(): void {
    if (this.plane) {
      this.plane.geometry.dispose();
      (this.plane.material as THREE.MeshBasicMaterial).map?.dispose();
      (this.plane.material as THREE.MeshBasicMaterial).dispose();
    }
    if (this.frame) {
      this.frame.geometry.dispose();
      (this.frame.material as THREE.MeshStandardMaterial).dispose();
    }
  }
}
