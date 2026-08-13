import * as THREE from 'three';

export interface GoldRingOptions {
  radius?: number;
  tube?: number;
  color?: number;
  metalness?: number;
  roughness?: number;
  rotationSpeed?: number;
  position?: THREE.Vector3;
}

export class GoldRing {
  mesh!: THREE.Mesh;
  private rotationSpeed: number;

  constructor(private options: GoldRingOptions = {}) {
    this.rotationSpeed = options.rotationSpeed ?? 0.15;
    this.createRing();
  }

  private createRing(): void {
    const {
      radius = 2.5,
      tube = 0.04,
      color = 0xC9A96E,
      metalness = 0.8,
      roughness = 0.2,
      position = new THREE.Vector3(0, 0, -2),
    } = this.options;

    const geometry = new THREE.TorusGeometry(radius, tube, 32, 100);
    const material = new THREE.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      transparent: true,
      opacity: 0.3,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(position);
    this.mesh.rotation.x = Math.PI * 0.3;
  }

  update(time: number, _delta: number): void {
    this.mesh.rotation.z = time * this.rotationSpeed;
    this.mesh.rotation.y = Math.sin(time * 0.3) * 0.1;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.MeshStandardMaterial).dispose();
  }
}
