import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { colorTexture, createCanvas } from './canvas';

/** A front loader with a turning drum, one unit wide, standing on its origin. */
export class WashingMachine extends THREE.Group {
  private laundry = createLaundry();

  constructor() {
    super();
    const white = new THREE.MeshPhysicalMaterial({
      color: '#fbfcfd',
      roughness: 0.28,
      clearcoat: 0.8,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: '#d5dbe0',
      metalness: 1,
      roughness: 0.16,
    });
    const body = new THREE.Mesh(new RoundedBoxGeometry(1, 1.36, 0.9, 4, 0.04), white);
    body.position.y = 0.68;

    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.2),
      new THREE.MeshStandardMaterial({ map: controlPanel(), roughness: 0.25 }),
    );
    panel.position.set(0, 1.22, 0.452);

    const door = new THREE.Group();
    door.position.set(0, 0.6, 0.45);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 20, 64), chrome);
    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.275, 0.022, 12, 64),
      new THREE.MeshStandardMaterial({ color: '#22303c', roughness: 0.3 }),
    );
    const drum = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 48),
      new THREE.MeshStandardMaterial({ color: '#33485a', metalness: 0.6, roughness: 0.35 }),
    );
    drum.position.z = 0.005;
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 32, 24),
      new THREE.MeshPhysicalMaterial({
        color: '#bfe9ff',
        transparent: true,
        opacity: 0.22,
        roughness: 0.03,
        clearcoat: 1,
      }),
    );
    glass.scale.z = 0.35;
    door.add(outer, inner, drum, this.laundry, glass);
    this.add(body, panel, door);
  }

  update(seconds: number) {
    this.laundry.rotation.z = -seconds * 4.5;
  }
}

function createLaundry() {
  const laundry = new THREE.Group();
  const colors = ['#e0243a', '#f7b92f', '#fdfdfd', '#23935a', '#5fb9e0', '#f58fae'];
  colors.forEach((color, i) => {
    const cloth = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.085, 2),
      new THREE.MeshStandardMaterial({ color, roughness: 0.9 }),
    );
    const angle = (i / colors.length) * Math.PI * 2;
    const distance = i % 2 ? 0.16 : 0.09;
    cloth.position.set(Math.cos(angle) * distance, Math.sin(angle) * distance, 0.03);
    cloth.scale.set(1.25, 0.8, 0.4);
    cloth.rotation.z = angle;
    laundry.add(cloth);
  });
  return laundry;
}

function controlPanel() {
  const { canvas, ctx } = createCanvas(920, 200);
  ctx.fillStyle = '#f3f6f8';
  ctx.fillRect(0, 0, 920, 200);
  ctx.fillStyle = '#1428a0';
  ctx.font = '700 58px "Figtree Variable", sans-serif';
  ctx.letterSpacing = '7px';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAMSUNG', 34, 102);
  ctx.fillStyle = '#16212b';
  ctx.beginPath();
  ctx.roundRect(610, 48, 276, 104, 16);
  ctx.fill();
  ctx.fillStyle = '#8df0ff';
  ctx.font = '600 56px "Figtree Variable", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('24:12', 664, 102);
  ctx.strokeStyle = '#b9c4cc';
  ctx.lineWidth = 12;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(500, 100, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d3152c';
  ctx.fillRect(496, 50, 8, 30);
  return colorTexture(canvas);
}
