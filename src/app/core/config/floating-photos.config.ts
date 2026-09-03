export interface FloatingWeddingPhotoConfig {
  id: number;
  src: string;
  alt: string;
  title: string;
  details: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  mobilePosition?: {
    x: number;
    y: number;
    z: number;
  };
  rotation: {
    x: number;
    y: number;
    z: number;
  };
  mobileRotation?: {
    x: number;
    y: number;
    z: number;
  };
  scale: number;
  mobileScale?: number;
  parallaxIntensity: number;
  depth: number;
}

export const FLOATING_WEDDING_PHOTOS: FloatingWeddingPhotoConfig[] = [
  {
    id: 1,
    src: 'images/MHDV5620.JPG.jpeg',
    alt: 'DHRUVI & PARTH ',
    title: 'DHRUVI & PARTH',
    details: ' FIRST DANCE &bull; SIDDHPUR',
    position: { x: -3.8, y: 1.5, z: -1 },
    mobilePosition: { x: -2.7, y: 3.0, z: -2 },
    rotation: { x: 0, y: 0.08, z: -0.05 },
    mobileRotation: { x: 0, y: 0.08, z: 0.08 },
    scale: 1.6,
    mobileScale: 1.0,
    parallaxIntensity: 0.08,
    depth: 1.2,
  },
  {
    id: 2,
    src: 'images/6958d3d4f6f5604275f4440a.jpg.jpeg',
    alt: 'High-Energy Sangeet Stage Performance',
    title: 'THE SANGEET NIGHT',
    details: 'STAGE PERFORMANCE ',
    position: { x: 4.5, y: 2.0, z: -1.4 },
    mobilePosition: { x: 2.7, y: 2.7, z: -2 },
    rotation: { x: 0, y: -0.08, z: 0.04 },
    mobileRotation: { x: 0, y: -0.08, z: -0.08 },
    scale: 1.5,
    mobileScale: 0.95,
    parallaxIntensity: 0.06,
    depth: 0.8,
  },
  {
    id: 3,
    src: 'images/WhatsApp Image 2026-09-03 at 11.04.03 PM.jpeg',
    alt: 'Bridal Henna & Graceful Dance',
    title: 'MANSI & SHIVAM',
    details: 'SANGEET DANCE',
    position: { x: -4.8, y: -2.0, z: -2.2 },
    mobilePosition: { x: -2.6, y: -3.0, z: -2 },
    rotation: { x: 0, y: 0.05, z: 0.03 },
    mobileRotation: { x: 0, y: 0.05, z: -0.06 },
    scale: 1.4,
    mobileScale: 0.95,
    parallaxIntensity: 0.04,
    depth: 1.5,
  },
  {
    id: 4,
    src: 'images/IMG_9533.JPG.jpeg',
    alt: 'Bridesmaids Choreographed Dance',
    title: 'BRIDESMAIDS SQUAD',
    details: 'FUN BOLLYWOOD FUSION ',
    position: { x: 4.8, y: -2.0, z: -1.8 },
    mobilePosition: { x: 2.6, y: -3.0, z: -2 },
    rotation: { x: 0, y: -0.1, z: -0.04 },
    mobileRotation: { x: 0, y: -0.1, z: 0.06 },
    scale: 1.4,
    mobileScale: 1.0,
    parallaxIntensity: 0.07,
    depth: 1.0,
  },
  {
    id: 5,
    src: 'images/Screenshot_20260904_014626_Instagram(1).jpg.jpeg',
    alt: 'BRIDE AND HER GANG',
    title: 'BRIDE & GANG',
    details: 'HIGH ENERGY FUSION',
    position: { x: -2.5, y: -2.8, z: -1.5 },
    rotation: { x: 0, y: 0.07, z: 0.05 },
    scale: 1.3,
    parallaxIntensity: 0.09,
    depth: 0.6,
  },
  {
    id: 6,
    src: 'images/6958d3aff6f5604275f43ed3.jpg.jpeg',
    alt: 'Mother-Daughter Emotional Moment',
    title: 'BRIDAL PERFORMANCE',
    details: 'BRIDAL BEAUTIFUL PERFORMANCE',
    position: { x: 2.4, y: 2, z: -3.0 },
    rotation: { x: 0, y: -0.05, z: -0.03 },
    scale: 1.3,
    parallaxIntensity: 0.03,
    depth: 1.8,
  },
];
