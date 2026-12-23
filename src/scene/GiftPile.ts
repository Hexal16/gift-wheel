import * as THREE from 'three';
import type { Player } from '../domain/types';
import { seededRandom, softSpot } from './canvas';
import { createGiftBox } from './giftBox';
import { boxHeight, stackGifts } from './pileLayout';

const TILT = 0.2;
const shadowMaterial = new THREE.MeshBasicMaterial({
  map: softSpot('rgba(70,20,40,0.5)', 'rgba(70,20,40,0)'),
  transparent: true,
  depthWrite: false,
});

/** A player's unopened gifts, stacked on the snow. */
export class GiftPile extends THREE.Group {
  private boxes = new THREE.Group();
  private size = new THREE.Vector2(1, 1);
  private hop = 0;

  constructor() {
    super();
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.5), shadowMaterial);
    shadow.position.set(0, 0.03, -0.6);
    this.boxes.rotation.x = TILT;
    this.add(shadow, this.boxes);
  }

  show(player: Player) {
    this.boxes.clear();
    this.visible = player.waiting.length > 0;
    if (!this.visible) return;

    const stacked = stackGifts(player);
    stacked.forEach(({ x, y, width }, i) => {
      const random = seededRandom(i * 97 + player.name.length);
      random();
      const box = createGiftBox(player.color);
      box.scale.setScalar(width);
      box.position.set(x, y, (random() - 0.5) * 0.12);
      box.rotation.y = (random() - 0.5) * 0.5;
      this.boxes.add(box);
    });
    this.size.set(
      Math.max(1.5, ...stacked.map((box) => (Math.abs(box.x) + box.width / 2) * 2)) + 0.25,
      Math.max(...stacked.map((box) => box.y + boxHeight(box.width))) + 0.5,
    );
    this.boxes.position.y = (Math.max(...stacked.map((box) => box.width)) / 2) * Math.sin(TILT);
    this.hop = 1;
  }

  fit(x: number, y: number, z: number, width: number, height: number) {
    this.position.set(x, y, z);
    this.scale.setScalar(Math.min(width / this.size.x, height / this.size.y, width / 1.9));
  }

  update(deltaSeconds: number) {
    this.hop = Math.max(0, this.hop - deltaSeconds * 2.2);
    const bounce = Math.sin(this.hop * Math.PI * 2) * this.hop * 0.08;
    this.boxes.scale.set(1 - bounce, 1 + bounce, 1);
  }
}
