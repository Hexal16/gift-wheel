import * as THREE from 'three';
import washingMachinePhoto from '../assets/samsung-washing-machine.webp';
import type { PlayerColor, Reveal } from '../domain/types';
import { colorTexture, createCanvas, softSpot } from './canvas';
import { Confetti } from './Confetti';
import { createGiftBox, type GiftBox } from './giftBox';
import { GOLD, PALETTE } from './palette';

const SHAKE_SECONDS = 1.1;
const DOWN = -0.42;

export interface PresentedGift {
  color: PlayerColor;
  reveal: Reveal | null;
}

/** The winner's moment: a sunburst in their colour, their gift, and what is inside it. */
export class Presentation extends THREE.Group {
  onLidOff: () => void = () => {};

  private rays = createRays();
  private stage = new THREE.Group();
  private confetti = new Confetti();
  private glow = createGlow();
  private box: GiftBox | null = null;
  private washingMachine = createWashingMachine();
  private prize: THREE.Object3D | null = null;
  private reveal: Reveal | null = null;
  private age = 0;
  private openedFor: number | null = null;
  private lidIsOff = false;

  constructor() {
    super();
    this.visible = false;
    this.stage.rotation.x = 0.22;
    this.stage.position.y = DOWN;
    this.add(this.rays, this.stage, this.confetti);
  }

  present({ color, reveal }: PresentedGift) {
    this.visible = true;
    this.age = 0;
    this.openedFor = null;
    this.lidIsOff = false;
    this.prize = null;
    this.reveal = reveal;
    this.box = createGiftBox(color);
    this.stage.clear();
    this.stage.add(this.box, this.glow);
    this.glow.visible = false;
    this.rays.material.uniforms.base.value.set(PALETTE[color].base);
    this.rays.material.uniforms.deep.value.set(PALETTE[color].deep);
    this.confetti.burst();
  }

  open() {
    this.openedFor ??= 0;
  }

  /** Shows an already opened gift without playing the opening again. */
  showOpened() {
    this.openedFor = SHAKE_SECONDS + 2;
  }

  dismiss() {
    this.visible = false;
  }

  update(seconds: number, deltaSeconds: number) {
    if (!this.visible || !this.box) return;
    this.age += deltaSeconds;
    this.rays.scale.setScalar(easeOut(this.age / 0.7) * 4);
    this.rays.material.uniforms.time.value = seconds;
    this.confetti.update(deltaSeconds);

    if (this.openedFor === null) this.waitForTap(seconds);
    else this.playOpening((this.openedFor += deltaSeconds), seconds);
  }

  private waitForTap(seconds: number) {
    const box = this.box!;
    const drop = Math.min(1, this.age / 0.9);
    box.position.y = (1 - bounceOut(drop)) * 2.2;
    box.scale.setScalar(0.92);
    const nudge = this.reveal ? Math.max(0, Math.sin(seconds * 2.1)) ** 12 : 0;
    box.rotation.set(
      0,
      0.5 + Math.sin(seconds * 0.8) * 0.14,
      Math.sin(seconds * 34) * 0.05 * nudge,
    );
  }

  private playOpening(elapsed: number, seconds: number) {
    const box = this.box!;
    box.position.y = 0;
    if (elapsed < SHAKE_SECONDS) {
      const force = elapsed / SHAKE_SECONDS;
      box.rotation.z = Math.sin(elapsed * 42) * 0.09 * force;
      box.scale.set(0.92 + force * 0.05, 0.92 - force * 0.06, 0.92 + force * 0.05);
      return;
    }
    if (!this.lidIsOff) this.takeLidOff();

    const since = elapsed - SHAKE_SECONDS;
    box.rotation.z = 0;
    box.lid.position.set(since * 1.5, 0.6 + since * 3.2 - since * since * 2.6, -since * 0.6);
    box.lid.rotation.z = -since * 4;
    box.lid.visible = since < 1.6;

    const rise = easeOut(since / 1.1);
    box.scale.setScalar(0.92 * (1 - rise * 0.9));
    box.visible = rise < 0.97;
    this.glow.scale.setScalar(1 + rise * 2.4);
    this.prize!.scale.setScalar(rise);
    this.prize!.position.y = 0.25 * (1 - rise) + Math.sin(rise * Math.PI) * 0.35;
    this.prize!.rotation.y = (1 - rise) * -5 + Math.sin(seconds * 0.9) * 0.38;
  }

  private takeLidOff() {
    this.lidIsOff = true;
    this.prize = this.createPrize(this.reveal);
    this.glow.visible = true;
    this.stage.add(this.prize);
    this.confetti.burst();
    this.onLidOff();
  }

  private createPrize(reveal: Reveal | null): THREE.Object3D {
    if (reveal?.photo) return createFramedPhoto(reveal.photo);
    return reveal?.kind === 'washing-machine' ? this.washingMachine : createStar();
  }
}

/** The real machine, cut out of its product photo. Made early so that it is loaded in time. */
function createWashingMachine() {
  const map = new THREE.TextureLoader().load(washingMachinePhoto);
  map.colorSpace = THREE.SRGBColorSpace;
  const machine = new THREE.Mesh(
    new THREE.PlaneGeometry(1.07, 1.4),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    }),
  );
  machine.position.y = 0.6;
  return new THREE.Group().add(machine);
}

function createFramedPhoto(source: string) {
  const group = new THREE.Group();
  const image = new Image();
  image.onload = () => {
    const scale = 1.45 / Math.max(image.width, image.height);
    const { canvas, ctx } = createCanvas(image.width, image.height);
    ctx.drawImage(image, 0, 0);
    const [width, height] = [image.width * scale, image.height * scale];
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.09, height + 0.09, 0.05),
      new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.25 }),
    );
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: colorTexture(canvas), toneMapped: false }),
    );
    photo.position.z = 0.027;
    group.add(frame, photo);
    group.children.forEach((child) => (child.position.y = 0.55));
  };
  image.src = source;
  return group;
}

function createStar() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.24 : 0.52;
    const angle = (i * Math.PI) / 5;
    shape.lineTo(Math.sin(angle) * radius, Math.cos(angle) * radius);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelSize: 0.05,
    bevelThickness: 0.08,
    bevelSegments: 5,
  });
  const material = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.2 });
  const star = new THREE.Mesh(geometry.translate(0, 0.62, -0.04), material);
  const group = new THREE.Group();
  group.add(star);
  return group;
}

function createGlow() {
  const material = new THREE.SpriteMaterial({
    map: softSpot('rgba(255,250,215,0.95)', 'rgba(255,240,180,0)'),
    transparent: true,
    depthWrite: false,
  });
  const glow = new THREE.Sprite(material);
  glow.position.set(0, 0.6, -0.9);
  return glow;
}

function createRays() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      base: { value: new THREE.Color() },
      deep: { value: new THREE.Color() },
      time: { value: 0 },
    },
    vertexShader: `
      varying vec2 point;
      void main() {
        point = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 base;
      uniform vec3 deep;
      uniform float time;
      varying vec2 point;
      void main() {
        float wave = sin(atan(point.y, point.x) * 14.0 + time * 0.5);
        float ray = smoothstep(-0.06, 0.06, wave);
        float distance = length(point);
        vec3 color = mix(mix(deep, base, 0.55), base, ray);
        color = mix(color, vec3(1.0), 0.35 * smoothstep(0.34, 0.0, distance));
        gl_FragColor = vec4(mix(color, deep, smoothstep(0.25, 0.8, distance) * 0.6), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const rays = new THREE.Mesh(new THREE.CircleGeometry(1, 64), material);
  rays.position.z = -1.4;
  return rays;
}

const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

function bounceOut(t: number) {
  if (t < 0.55) return (t / 0.55) ** 2;
  if (t < 0.82) return 1 - 0.13 * (1 - ((t - 0.685) / 0.135) ** 2);
  return 1 - 0.03 * (1 - ((t - 0.91) / 0.09) ** 2);
}
