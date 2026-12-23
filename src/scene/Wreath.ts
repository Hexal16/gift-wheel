import * as THREE from 'three';
import { seededRandom, softSpot } from './canvas';
import { GOLD } from './palette';

const NEEDLES = 5200;
const BULBS = 26;
const BULB_COLORS = ['#ffd873', '#ff5a4e', '#7fe0ff', '#ffd873', '#8dff9e'];
const RING = 1.13;
const THICKNESS = 0.085;

/** A pine wreath with berries, baubles and lights that chase while the wheel turns. */
export class Wreath extends THREE.Group {
  private bulbs: THREE.InstancedMesh;
  private glow: THREE.Points;
  private lit = new THREE.Color();

  constructor() {
    super();
    const random = seededRandom(7);
    this.bulbs = createBulbs();
    this.glow = createGlow();
    this.add(createNeedles(random), ...createOrnaments(random), this.bulbs, this.glow);
  }

  update(seconds: number, excitement: number) {
    const glowColors = this.glow.geometry.getAttribute('color');
    for (let i = 0; i < BULBS; i++) {
      const calm = 0.65 + 0.35 * Math.sin(seconds * 1.6 + i * 2.4);
      const chase = (i + Math.floor(seconds * 14)) % 3 === 0 ? 1.3 : 0.12;
      const level = THREE.MathUtils.lerp(calm, chase, excitement);
      this.lit.set(BULB_COLORS[i % BULB_COLORS.length]).multiplyScalar(0.35 + level);
      this.bulbs.setColorAt(i, this.lit);
      this.lit.multiplyScalar(level * 0.6);
      glowColors.setXYZ(i, this.lit.r, this.lit.g, this.lit.b);
    }
    this.bulbs.instanceColor!.needsUpdate = true;
    glowColors.needsUpdate = true;
  }
}

function createNeedles(random: () => number) {
  const geometry = new THREE.ConeGeometry(0.0085, 0.15, 4, 1, true).translate(0, 0.075, 0);
  const material = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(geometry, material, NEEDLES);
  const up = new THREE.Vector3(0, 1, 0);
  const shades = ['#0d4a2c', '#14663a', '#1d7f45', '#2f9a52', '#0a3b26'];

  for (let i = 0; i < NEEDLES; i++) {
    const around = random() * Math.PI * 2;
    const tube = random() * Math.PI * 2;
    const depth = THICKNESS * Math.sqrt(random());
    const outward = new THREE.Vector3(Math.cos(around), Math.sin(around), 0);
    const along = new THREE.Vector3(-Math.sin(around), Math.cos(around), 0);
    const flare = outward.clone().multiplyScalar(Math.cos(tube)).setZ(Math.sin(tube));
    const position = outward.clone().multiplyScalar(RING).addScaledVector(flare, depth);
    const direction = along
      .multiplyScalar(0.75)
      .addScaledVector(flare, 0.9)
      .add(new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.3).multiplyScalar(0.7))
      .normalize();
    const turn = new THREE.Quaternion().setFromUnitVectors(up, direction);
    const size = new THREE.Vector3().setScalar(0.65 + random() * 0.6);
    mesh.setMatrixAt(i, new THREE.Matrix4().compose(position, turn, size));

    const snowy = position.y > 0.2 && random() < 0.12;
    const shade = snowy ? '#eaf6f4' : shades[Math.floor(random() * shades.length)];
    mesh.setColorAt(i, new THREE.Color(shade));
  }
  return mesh;
}

function createOrnaments(random: () => number) {
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const group = (count: number, color: string, radius: number, metalness: number) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.18, metalness });
    const mesh = new THREE.InstancedMesh(sphere, material, count);
    for (let i = 0; i < count; i++) {
      const around = ((i + random() * 0.5) / count) * Math.PI * 2;
      const distance = RING + (random() - 0.5) * 0.1;
      const size = radius * (0.85 + random() * 0.3);
      const position = new THREE.Vector3(
        Math.cos(around) * distance,
        Math.sin(around) * distance,
        0.1 + random() * 0.04,
      );
      mesh.setMatrixAt(i, new THREE.Matrix4().makeScale(size, size, size).setPosition(position));
    }
    return mesh;
  };
  return [
    group(9, GOLD, 0.058, 0.9),
    group(7, '#c5162e', 0.066, 0.35),
    group(44, '#e0243a', 0.021, 0),
  ];
}

function bulbPosition(i: number) {
  const around = (i / BULBS) * Math.PI * 2 + 0.12;
  const distance = RING + (i % 2 ? 0.045 : -0.05);
  return new THREE.Vector3(Math.cos(around) * distance, Math.sin(around) * distance, 0.15);
}

function createBulbs() {
  const geometry = new THREE.SphereGeometry(0.022, 12, 10);
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial(), BULBS);
  for (let i = 0; i < BULBS; i++) {
    mesh.setMatrixAt(i, new THREE.Matrix4().setPosition(bulbPosition(i)));
    mesh.setColorAt(i, new THREE.Color());
  }
  return mesh;
}

function createGlow() {
  const geometry = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: BULBS }, (_, i) => bulbPosition(i)),
  );
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(BULBS * 3), 3));
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 1,
      map: softSpot('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
}
