import * as THREE from 'three';

export interface ParticleSystemOptions {
  count?: number;
  color?: number;
  size?: number;
  spread?: THREE.Vector3;
  speed?: number;
  opacity?: number;
  type?: 'petal' | 'dust';
}

export class ParticleSystem {
  points!: THREE.Points;
  private geometry!: THREE.BufferGeometry;
  private material!: THREE.PointsMaterial;
  private velocities: Float32Array;
  private originalPositions: Float32Array;
  private count: number;
  private speed: number;
  private spread: THREE.Vector3;

  constructor(private options: ParticleSystemOptions = {}) {
    this.count = options.count ?? 100;
    this.speed = options.speed ?? 0.3;
    this.spread = options.spread ?? new THREE.Vector3(10, 8, 5);
    this.velocities = new Float32Array(this.count * 3);
    this.originalPositions = new Float32Array(this.count * 3);

    this.createParticles();
  }

  private createParticles(): void {
    const {
      color = 0xC9A96E,
      size = 0.03,
      opacity = 0.5,
      type = 'dust',
    } = this.options;

    this.geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const alphas = new Float32Array(this.count);

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;

      positions[i3] = (Math.random() - 0.5) * this.spread.x;
      positions[i3 + 1] = (Math.random() - 0.5) * this.spread.y;
      positions[i3 + 2] = (Math.random() - 0.5) * this.spread.z;

      this.originalPositions[i3] = positions[i3];
      this.originalPositions[i3 + 1] = positions[i3 + 1];
      this.originalPositions[i3 + 2] = positions[i3 + 2];

      // Random velocities for drift
      this.velocities[i3] = (Math.random() - 0.5) * 0.01;
      this.velocities[i3 + 1] = Math.random() * 0.005 + 0.002; // upward drift
      this.velocities[i3 + 2] = (Math.random() - 0.5) * 0.01;

      sizes[i] = type === 'petal'
        ? size * (Math.random() * 1.5 + 0.5)
        : size * (Math.random() * 0.8 + 0.3);

      alphas[i] = Math.random() * opacity;
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    // Create a soft circular texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    if (type === 'petal') {
      // Petal-shaped particle
      ctx.fillStyle = `rgba(255, 255, 255, 1)`;
      ctx.beginPath();
      ctx.ellipse(16, 16, 12, 8, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft circular dot
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);
    }

    const texture = new THREE.CanvasTexture(canvas);

    this.material = new THREE.PointsMaterial({
      color,
      size: size * 2,
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geometry, this.material);
  }

  update(time: number, _delta: number): void {
    const positions = this.geometry.attributes['position'].array as Float32Array;

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;

      // Sine-wave based floating movement
      positions[i3] = this.originalPositions[i3] +
        Math.sin(time * this.speed + i * 0.5) * 0.2;
      positions[i3 + 1] = this.originalPositions[i3 + 1] +
        Math.sin(time * this.speed * 0.8 + i * 0.3) * 0.15 +
        Math.sin(time * 0.2) * 0.05;
      positions[i3 + 2] = this.originalPositions[i3 + 2] +
        Math.cos(time * this.speed * 0.6 + i * 0.7) * 0.1;
    }

    this.geometry.attributes['position'].needsUpdate = true;
  }

  setOpacity(opacity: number): void {
    this.material.opacity = opacity;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.map?.dispose();
    this.material.dispose();
  }
}
