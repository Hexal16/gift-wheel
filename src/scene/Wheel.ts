import * as THREE from 'three';
import { colorTexture, createCanvas } from './canvas';
import { DISPLAY_FONT, GOLD } from './palette';
import { type FaceSlice, paintWheelFace } from './wheelFace';
import { Wreath } from './Wreath';

export const WHEEL_OUTER_RADIUS = 1.27;
const FACE_RADIUS = 0.92;
const FACE_PIXELS = 1280;
const PEGS = 24;
const MORPH_SECONDS = 1.1;

export class Wheel extends THREE.Group {
  onTick: (speed: number) => void = () => {};

  private disc = new THREE.Group();
  private pointer = createPointer();
  private wreath = new Wreath();
  private face = createCanvas(FACE_PIXELS);
  private texture = colorTexture(this.face.canvas);
  private shown: FaceSlice[] = [];
  private morph: { from: FaceSlice[]; to: FaceSlice[]; elapsed: number } | null = null;
  private turns = 0;
  private speed = 0;
  private flick = 0;

  constructor() {
    super();
    this.disc.add(createFace(this.texture), createPegs());
    this.add(
      this.wreath,
      createCandyRim(),
      ...createGoldRings(),
      this.disc,
      createHub(),
      this.pointer,
    );
    document.fonts.load(`40px ${DISPLAY_FONT}`, 'Aā').then(() => this.paint());
  }

  /** Slices glide to their new widths, so everybody can see the chances change. */
  setSlices(slices: FaceSlice[]) {
    if (this.shown.length === 0) {
      this.shown = slices;
      this.paint();
      return;
    }
    this.morph = { from: this.shown, to: slices, elapsed: 0 };
  }

  setTurns(turns: number, deltaSeconds: number) {
    const pegsPassed = Math.abs(Math.floor(turns * PEGS) - Math.floor(this.turns * PEGS));
    this.speed = deltaSeconds > 0 ? Math.abs(turns - this.turns) / deltaSeconds : 0;
    if (pegsPassed > 0 && this.speed > 0) {
      this.flick = Math.min(0.55, 0.22 + this.speed * 0.3);
      this.onTick(this.speed);
    }
    this.turns = turns;
    this.disc.rotation.z = -turns * Math.PI * 2;
  }

  update(seconds: number, deltaSeconds: number) {
    this.flick *= Math.exp(-deltaSeconds * 11);
    this.pointer.rotation.z = this.flick;
    this.wreath.update(seconds, Math.min(1, this.speed * 3));
    if (this.morph) this.stepMorph(deltaSeconds);
  }

  private stepMorph(deltaSeconds: number) {
    const morph = this.morph!;
    morph.elapsed += deltaSeconds;
    const progress = Math.min(1, morph.elapsed / MORPH_SECONDS);
    const eased = 1 - (1 - progress) ** 3;
    const { from, to } = morph;

    if (progress === 1) {
      this.shown = to;
      this.morph = null;
    } else {
      this.shown = blendSlices(from, to, eased);
    }
    this.paint();
  }

  private paint() {
    paintWheelFace(this.face.ctx, this.shown);
    this.texture.needsUpdate = true;
  }
}

function blendSlices(from: FaceSlice[], to: FaceSlice[], amount: number): FaceSlice[] {
  const leaving = from.filter((old) => !to.some((slice) => slice.playerId === old.playerId));
  const everyone = [...to, ...leaving.map((slice) => ({ ...slice, share: 0 }))];
  let start = 0;
  return everyone.map((slice) => {
    const before = from.find((old) => old.playerId === slice.playerId)?.share ?? 0;
    const share = THREE.MathUtils.lerp(before, slice.share, amount);
    const blended = { ...slice, start, share };
    start += share;
    return blended;
  });
}

const goldMaterial = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.22 });

function createFace(map: THREE.Texture) {
  const material = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.75,
    specularIntensity: 0.25,
    clearcoat: 0.18,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.55,
  });
  const face = new THREE.Mesh(new THREE.CircleGeometry(FACE_RADIUS, 96), material);
  face.position.z = 0.06;
  return face;
}

function createPegs() {
  const pegs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 16, 12), goldMaterial, PEGS);
  for (let i = 0; i < PEGS; i++) {
    const angle = (i / PEGS) * Math.PI * 2;
    const position = new THREE.Vector3(Math.sin(angle), Math.cos(angle), 0).multiplyScalar(0.875);
    pegs.setMatrixAt(i, new THREE.Matrix4().setPosition(position.setZ(0.075)));
  }
  return pegs;
}

function createCandyRim() {
  const { canvas, ctx } = createCanvas(128);
  ctx.fillStyle = '#fffaf2';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#d3152c';
  for (const x of [-128, 0, 128]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 62, 0);
    ctx.lineTo(x + 62 + 128, 128);
    ctx.lineTo(x + 128, 128);
    ctx.fill();
  }
  const map = colorTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(26, 1);
  const material = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  return new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.056, 24, 160), material);
}

function createGoldRings() {
  return [0.922, 1.045].map((radius) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.015, 12, 128), goldMaterial);
    ring.position.z = 0.055;
    return ring;
  });
}

function createHub() {
  const hub = new THREE.Group();
  const enamel = new THREE.MeshPhysicalMaterial({
    color: '#c3132a',
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.235, 48, 32), enamel);
  dome.scale.z = 0.42;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 16, 64), goldMaterial);
  hub.add(dome, ring);
  hub.position.z = 0.09;
  return hub;
}

function createPointer() {
  const outline = (scale: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.21 * scale);
    shape.bezierCurveTo(0.02, -0.1, 0.1 * scale, -0.05, 0.1 * scale, 0.03);
    shape.absarc(0, 0.03, 0.1 * scale, 0, Math.PI, false);
    shape.bezierCurveTo(-0.1 * scale, -0.05, -0.02, -0.1, 0, -0.21 * scale);
    return shape;
  };
  const bevel = { bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 24 };
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(outline(1), { depth: 0.03, ...bevel }),
    new THREE.MeshStandardMaterial({ color: '#e09a1c', metalness: 0.75, roughness: 0.42 }),
  );
  const jewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.066, 32, 20),
    new THREE.MeshPhysicalMaterial({ color: '#c3132a', roughness: 0.12, clearcoat: 1 }),
  );
  jewel.scale.z = 0.6;
  jewel.position.set(0, 0.03, 0.045);
  const pointer = new THREE.Group();
  pointer.add(frame, jewel);
  pointer.position.set(0, 1.035, 0.17);
  return pointer;
}
