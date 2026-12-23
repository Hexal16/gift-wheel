type Draw = (ctx: CanvasRenderingContext2D) => void;

const star: Draw = (ctx) => {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.42 : 1;
    const angle = (i * Math.PI) / 5;
    ctx.lineTo(Math.sin(angle) * radius, -Math.cos(angle) * radius);
  }
  ctx.closePath();
  ctx.fill();
};

const snowflake: Draw = (ctx) => {
  ctx.lineWidth = 0.16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -1);
    ctx.moveTo(-0.28, -0.88);
    ctx.lineTo(0, -0.6);
    ctx.lineTo(0.28, -0.88);
    ctx.rotate(Math.PI / 3);
  }
  ctx.stroke();
};

const bauble: Draw = (ctx) => {
  ctx.beginPath();
  ctx.arc(0, 0.2, 0.72, 0, Math.PI * 2);
  ctx.rect(-0.2, -0.78, 0.4, 0.3);
  ctx.fill();
};

const tree: Draw = (ctx) => {
  ctx.beginPath();
  for (const [top, width] of [
    [-1, 0.45],
    [-0.55, 0.65],
    [-0.05, 0.85],
  ]) {
    ctx.moveTo(0, top);
    ctx.lineTo(width, top + 0.75);
    ctx.lineTo(-width, top + 0.75);
  }
  ctx.rect(-0.14, 0.7, 0.28, 0.3);
  ctx.fill();
};

export const MOTIFS = [star, snowflake, bauble, tree];

export function stamp(
  ctx: CanvasRenderingContext2D,
  motif: Draw,
  x: number,
  y: number,
  size: number,
  angle = 0,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  motif(ctx);
  ctx.restore();
}
