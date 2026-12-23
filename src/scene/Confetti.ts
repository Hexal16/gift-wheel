import * as THREE from 'three';

const PIECES = 220;
const COLORS = ['#d81f35', '#f7b92f', '#8fd6ee', '#23935a', '#ffffff', '#f58fae'];

interface Piece {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  spin: THREE.Euler;
}

export class Confetti extends THREE.InstancedMesh {
  private pieces: Piece[] = [];
  private pose = new THREE.Object3D();
  private age = Infinity;

  constructor() {
    super(
      new THREE.PlaneGeometry(0.045, 0.028),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
      PIECES,
    );
    this.frustumCulled = false;
    this.visible = false;
    for (let i = 0; i < PIECES; i++) this.setColorAt(i, new THREE.Color(COLORS[i % COLORS.length]));
  }

  burst() {
    this.age = 0;
    this.visible = true;
    this.pieces = Array.from({ length: PIECES }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 2.1;
      return {
        position: new THREE.Vector3(0, 0, 0.6),
        velocity: new THREE.Vector3(
          Math.cos(angle) * speed,
          Math.sin(angle) * speed + 1.3,
          (Math.random() - 0.3) * 0.8,
        ),
        spin: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      };
    });
  }

  update(deltaSeconds: number) {
    if (!this.visible) return;
    this.age += deltaSeconds;
    this.visible = this.age < 5;
    const drag = Math.exp(-deltaSeconds * 1.7);
    this.pieces.forEach(({ position, velocity, spin }, i) => {
      velocity.multiplyScalar(drag);
      velocity.y -= deltaSeconds * 1.5;
      position.addScaledVector(velocity, deltaSeconds);
      spin.x += deltaSeconds * 6;
      spin.y += deltaSeconds * 4;
      this.pose.position.copy(position);
      this.pose.rotation.copy(spin);
      this.pose.updateMatrix();
      this.setMatrixAt(i, this.pose.matrix);
    });
    this.instanceMatrix.needsUpdate = true;
  }
}
