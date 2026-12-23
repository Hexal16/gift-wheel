import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COLOR_ORDER } from '../domain/presets';
import type { PlayerColor } from '../domain/types';
import { colorTexture, createCanvas } from './canvas';
import { MOTIFS, stamp } from './motifs';
import { GOLD, PALETTE } from './palette';

const BODY_HEIGHT = 0.6;
const LID_HEIGHT = 0.18;
const RIBBON = 0.17;

const paper = {
  body: new RoundedBoxGeometry(1, BODY_HEIGHT, 1, 3, 0.03).translate(0, BODY_HEIGHT / 2, 0),
  lid: new RoundedBoxGeometry(1.07, LID_HEIGHT, 1.07, 3, 0.03).translate(0, LID_HEIGHT / 2, 0),
};
const ribbon = { body: crossBand(1.015, BODY_HEIGHT), lid: lidRibbon() };

const goldRibbon = new THREE.MeshStandardMaterial({
  color: GOLD,
  metalness: 0.55,
  roughness: 0.3,
  side: THREE.DoubleSide,
});
const redRibbon = new THREE.MeshStandardMaterial({
  color: '#d3152c',
  roughness: 0.35,
  side: THREE.DoubleSide,
});
const papers = new Map<PlayerColor, THREE.Material>();

export interface GiftBox extends THREE.Group {
  lid: THREE.Group;
}

/** A wrapped box, one unit wide, standing on its origin, with a lid that can come off. */
export function createGiftBox(color: PlayerColor): GiftBox {
  const wrap = paperFor(color);
  const band = color === 'gold' || color === 'orange' || color === 'snow' ? redRibbon : goldRibbon;
  const lid = new THREE.Group();
  lid.add(new THREE.Mesh(paper.lid, wrap), new THREE.Mesh(ribbon.lid, band));
  lid.position.y = BODY_HEIGHT;

  const box = new THREE.Group();
  box.add(new THREE.Mesh(paper.body, wrap), new THREE.Mesh(ribbon.body, band), lid);
  return Object.assign(box, { lid });
}

function crossBand(width: number, height: number) {
  return mergeGeometries([
    new THREE.BoxGeometry(width, height, RIBBON).translate(0, height / 2, 0),
    new THREE.BoxGeometry(RIBBON, height, width).translate(0, height / 2, 0),
  ]);
}

function lidRibbon() {
  const loop = (side: number) =>
    new THREE.TorusGeometry(0.13, 0.045, 10, 28)
      .scale(1.25, 0.8, 1.5)
      .rotateZ(side * 0.45)
      .translate(side * 0.16, LID_HEIGHT + 0.11, 0);
  const knot = new THREE.SphereGeometry(0.075, 16, 12).translate(0, LID_HEIGHT + 0.06, 0);
  return mergeGeometries([crossBand(1.085, LID_HEIGHT + 0.012), loop(1), loop(-1), knot]);
}

function paperFor(color: PlayerColor) {
  const existing = papers.get(color);
  if (existing) return existing;

  const { base, ink } = PALETTE[color];
  const { canvas, ctx } = createCanvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.5;
  const motif = MOTIFS[COLOR_ORDER.indexOf(color) % MOTIFS.length];
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      stamp(ctx, motif, column * 64 + (row % 2) * 32 + 16, row * 64 + 32, 14, row * 0.4);
    }
  }
  const material = new THREE.MeshStandardMaterial({ map: colorTexture(canvas), roughness: 0.38 });
  papers.set(color, material);
  return material;
}
