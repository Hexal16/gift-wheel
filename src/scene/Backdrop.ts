import * as THREE from 'three';
import { colorTexture, createCanvas, seededRandom, softSpot } from './canvas';

const FLAKES = 130;

/** A painted red door behind the wheel, a bank of snow in front of it, and falling snow. */
export class Backdrop extends THREE.Group {
  private door = createDoor();
  private bank = createSnowBank();
  private shadow = createWheelShadow();
  private snow = createSnow();

  constructor() {
    super();
    this.add(this.door, this.bank, this.shadow, this.snow);
  }

  layout(view: THREE.Vector2, wheel: THREE.Vector3, wheelScale: number, groundY: number) {
    this.door.scale.setScalar(Math.max(view.x, view.y) * 1.3);
    this.shadow.position.set(wheel.x + 0.08 * wheelScale, wheel.y - 0.12 * wheelScale, -0.45);
    this.shadow.scale.setScalar(wheelScale * 3.5);
    this.bank.position.set(0, groundY, -0.3);
    this.bank.scale.set(view.x * 1.2, view.y, 1);
  }

  update(deltaSeconds: number, seconds: number) {
    const positions = this.snow.geometry.getAttribute('position');
    for (let i = 0; i < FLAKES; i++) {
      const fall = 0.16 + (i % 7) * 0.035;
      const y = positions.getY(i) - deltaSeconds * fall;
      positions.setY(i, y < -3 ? 3 : y);
      positions.setX(i, positions.getX(i) + Math.sin(seconds * 0.7 + i) * deltaSeconds * 0.06);
    }
    positions.needsUpdate = true;
  }
}

function createDoor() {
  const { canvas, ctx } = createCanvas(1024);
  const light = ctx.createRadialGradient(512, 420, 60, 512, 480, 620);
  light.addColorStop(0, '#c4243a');
  light.addColorStop(0.5, '#97152a');
  light.addColorStop(1, '#5e0a1b');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 64) {
    ctx.fillStyle = 'rgba(45,2,12,0.42)';
    ctx.fillRect(x, 0, 3, 1024);
    ctx.fillStyle = 'rgba(255,170,170,0.1)';
    ctx.fillRect(x + 3, 0, 2, 1024);
  }
  const material = new THREE.MeshBasicMaterial({ map: colorTexture(canvas) });
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  door.position.z = -0.6;
  return door;
}

function createSnowBank() {
  const { canvas, ctx } = createCanvas(8, 256);
  const shade = ctx.createLinearGradient(0, 0, 0, 256);
  shade.addColorStop(0, '#ffffff');
  shade.addColorStop(0.35, '#eef4fa');
  shade.addColorStop(1, '#cfdfee');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 8, 256);

  const shape = new THREE.Shape();
  shape.moveTo(-0.5, -1);
  shape.lineTo(-0.5, 0.05);
  shape.bezierCurveTo(-0.3, 0.1, -0.2, 0.015, 0, 0.03);
  shape.bezierCurveTo(0.18, 0.045, 0.3, 0.09, 0.5, 0.045);
  shape.lineTo(0.5, -1);
  const geometry = new THREE.ShapeGeometry(shape, 32);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) uv.setXY(i, 0.5, 1 + (position.getY(i) - 0.08) * 3);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: colorTexture(canvas) }));
}

function createWheelShadow() {
  const material = new THREE.MeshBasicMaterial({
    map: softSpot('rgba(30,0,8,1)', 'rgba(30,0,8,0)'),
    transparent: true,
    depthWrite: false,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
}

function createSnow() {
  const random = seededRandom(3);
  const points = Array.from(
    { length: FLAKES },
    () => new THREE.Vector3((random() - 0.5) * 9, (random() - 0.5) * 6, -0.2 + random() * 2.4),
  );
  const material = new THREE.PointsMaterial({
    size: 0.2,
    map: softSpot('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  });
  return new THREE.Points(new THREE.BufferGeometry().setFromPoints(points), material);
}
