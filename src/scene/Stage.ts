import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { turnsAt } from '../domain/spin';
import type { Player, Turn } from '../domain/types';
import { Backdrop } from './Backdrop';
import { Confetti } from './Confetti';
import { GiftPile } from './GiftPile';
import { Presentation } from './Presentation';
import { Wheel, WHEEL_OUTER_RADIUS } from './Wheel';
import type { FaceSlice } from './wheelFace';

const CAMERA_DISTANCE = 10;
const PRESENTATION_Z = 4;
const PILE_Z = 0.8;
const SLOW_FRAME_SECONDS = 1 / 40;
const FRAMES_PER_CHECK = 90;

/** Screen areas, in CSS pixels, that the page keeps free for the 3D objects. */
export interface StageLayout {
  wheel: DOMRect;
  piles: Map<string, DOMRect>;
}

/** Owns the 3D scene and draws it. The page tells it what to show and where. */
export class Stage {
  readonly wheel = new Wheel();
  readonly presentation = new Presentation();

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  private backdrop = new Backdrop();
  private piles = new Map<string, GiftPile>();
  private confetti = new Confetti();
  private celebrating = false;
  private pixelRatio = Math.min(devicePixelRatio, 2);
  private frames = { count: 0, seconds: 0 };
  private turn: Turn | null = null;
  private restingTurns = 0;
  private isHeld = false;
  private lastFrame = performance.now();

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.camera.position.z = CAMERA_DISTANCE;
    this.presentation.position.z = PRESENTATION_Z;

    const environment = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.62;
    environment.dispose();

    const lamp = new THREE.DirectionalLight('#fff1dc', 2.1);
    lamp.position.set(-3, 5, 7);
    this.scene.add(this.backdrop, this.wheel, this.presentation, this.confetti, lamp);
    this.renderer.setAnimationLoop(() => this.draw());
  }

  showPlayers(players: Player[], slices: FaceSlice[]) {
    this.wheel.setSlices(slices);
    for (const [id, pile] of this.piles) {
      if (players.some((player) => player.id === id)) continue;
      this.scene.remove(pile);
      this.piles.delete(id);
    }
    for (const player of players) {
      const pile = this.piles.get(player.id) ?? new GiftPile();
      pile.show(player);
      this.piles.set(player.id, pile);
      this.scene.add(pile);
    }
  }

  layout({ wheel, piles }: StageLayout) {
    const { clientWidth, clientHeight } = this.renderer.domElement;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();

    const centre = this.toWorld(wheel.x + wheel.width / 2, wheel.y + wheel.height / 2, 0);
    const scale = ((wheel.width / 2) * this.unitsPerPixel(0)) / WHEEL_OUTER_RADIUS;
    this.wheel.position.copy(centre);
    this.wheel.scale.setScalar(scale);
    this.confetti.position.set(centre.x, centre.y, 1);

    const pileUnits = this.unitsPerPixel(PILE_Z);
    let groundPixels = clientHeight;
    for (const [id, rect] of piles) {
      const foot = this.toWorld(rect.x + rect.width / 2, rect.bottom, PILE_Z);
      const [width, height] = [rect.width * pileUnits, rect.height * pileUnits];
      this.piles.get(id)?.fit(foot.x, foot.y, PILE_Z, width, height);
      groundPixels = Math.min(groundPixels, rect.bottom);
    }

    const view = new THREE.Vector2(clientWidth, clientHeight).multiplyScalar(this.unitsPerPixel(0));
    const ground = this.toWorld(0, groundPixels - 14, 0);
    this.backdrop.layout(view, centre, scale, ground.y);

    const narrow = Math.min(1, this.camera.aspect / 0.72);
    this.presentation.scale.setScalar(narrow);
  }

  playTurn(turn: Turn) {
    this.turn = turn;
    this.isHeld = false;
  }

  restAt(turns: number) {
    this.turn = null;
    this.isHeld = false;
    this.restingTurns = turns;
  }

  /** Follows the hand that is turning the wheel. */
  holdAt(turns: number) {
    this.isHeld = true;
    this.restingTurns = turns;
  }

  /** Keeps confetti flying over the wheel until it is switched off. */
  celebrate(on: boolean) {
    this.celebrating = on;
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.renderer.dispose();
  }

  private draw() {
    const now = performance.now();
    const deltaSeconds = Math.min(0.1, (now - this.lastFrame) / 1000);
    const seconds = now / 1000;
    this.lastFrame = now;
    this.adaptQuality(deltaSeconds);

    const turns = this.turn
      ? turnsAt(this.turn, Date.now() - this.turn.startedAt)
      : this.restingTurns;
    this.wheel.setTurns(turns, this.turn || this.isHeld ? deltaSeconds : 0);
    this.wheel.update(seconds, deltaSeconds);
    this.backdrop.update(deltaSeconds, seconds);
    this.presentation.update(seconds, deltaSeconds);
    this.piles.forEach((pile) => pile.update(deltaSeconds));
    if (this.celebrating && !this.confetti.visible) this.confetti.burst();
    this.confetti.update(deltaSeconds);
    this.renderer.render(this.scene, this.camera);
  }

  /** Draws fewer pixels on devices that cannot keep the wheel smooth. */
  private adaptQuality(deltaSeconds: number) {
    this.frames.count += 1;
    this.frames.seconds += deltaSeconds;
    if (this.frames.count < FRAMES_PER_CHECK) return;

    const isSlow = this.frames.seconds / this.frames.count > SLOW_FRAME_SECONDS;
    this.frames = { count: 0, seconds: 0 };
    if (!isSlow || this.pixelRatio <= 1) return;
    this.pixelRatio = Math.max(1, this.pixelRatio - 0.35);
    this.renderer.setPixelRatio(this.pixelRatio);
  }

  private unitsPerPixel(z: number) {
    const visible = 2 * (CAMERA_DISTANCE - z) * Math.tan((this.camera.fov * Math.PI) / 360);
    return visible / this.renderer.domElement.clientHeight;
  }

  private toWorld(x: number, y: number, z: number) {
    const { clientWidth, clientHeight } = this.renderer.domElement;
    const scale = this.unitsPerPixel(z);
    return new THREE.Vector3((x - clientWidth / 2) * scale, (clientHeight / 2 - y) * scale, z);
  }
}
