import * as THREE from "three";

const PINK = 0xff2fd6, CYAN = 0x2fe9ff, PURPLE = 0x7c3cff, BG = 0x05010f;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("bg");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(BG);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(BG, 0.03);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 3, 12);

// Glowing grid floor
const grid = new THREE.GridHelper(200, 100, PINK, PURPLE);
grid.material.transparent = true;
grid.material.opacity = 0.35;
scene.add(grid);

// Neon city towers
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const edgeGeo = new THREE.EdgesGeometry(boxGeo);
for (let i = 0; i < 70; i++) {
  const h = 3 + Math.random() * 16;
  const w = 1 + Math.random() * 1.5;
  const side = Math.random() < 0.5 ? -1 : 1;
  const tower = new THREE.Group();
  tower.add(new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: 0x0a0618 })));
  tower.add(new THREE.LineSegments(
    edgeGeo,
    new THREE.LineBasicMaterial({ color: Math.random() < 0.5 ? PINK : CYAN })
  ));
  tower.scale.set(w, h, w);
  tower.position.set(side * (8 + Math.random() * 24), h / 2, 10 - Math.random() * 90);
  scene.add(tower);
}

// Hologram core with rings
const core = new THREE.Group();
core.position.set(4, 3.5, 2);
core.add(new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.4, 1),
  new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.8 })
));
const rings = [];
[2.2, 2.8].forEach((r, i) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(r, 0.02, 16, 120),
    new THREE.MeshBasicMaterial({ color: i ? PINK : PURPLE })
  );
  ring.rotation.x = Math.PI / 2.5 + i;
  core.add(ring);
  rings.push(ring);
});
scene.add(core);

// Particles
const count = 1200;
const pos = new Float32Array(count * 3);
for (let i = 0; i < count; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 60;
  pos[i * 3 + 1] = Math.random() * 25;
  pos[i * 3 + 2] = 15 - Math.random() * 100;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
scene.add(new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ color: CYAN, size: 0.06, transparent: true, opacity: 0.8 })
));

// Mouse and scroll
let mx = 0, my = 0;
window.addEventListener("mousemove", (e) => {
  mx = (e.clientX / window.innerWidth - 0.5) * 2;
  my = (e.clientY / window.innerHeight - 0.5) * 2;
});
function scrollAmount() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? window.scrollY / max : 0;
}

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  if (!reduceMotion) {
    core.rotation.y = t * 0.4;
    core.position.y = 3.5 + Math.sin(t) * 0.25;
    rings[0].rotation.z = t * 0.6;
    rings[1].rotation.z = -t * 0.5;

    const targetZ = 12 - scrollAmount() * 55;
    camera.position.z += (targetZ - camera.position.z) * 0.05;
    camera.position.x += (mx * 1.5 - camera.position.x) * 0.03;
    camera.position.y += (3 - my * 0.8 - camera.position.y) * 0.03;
    core.position.z = camera.position.z - 10;
    camera.lookAt(camera.position.x * 0.3, 3, camera.position.z - 15);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth /