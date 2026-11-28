import * as THREE from "three";

const VIOLET = 0x7c5cff, LIME = 0xb6ff3b, BG = 0x050505;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("bg");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(BG);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(BG, 0.02);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 14);

// 3D network of nodes and connections
const net = new THREE.Group();
scene.add(net);

const N = 140;
const pts = [];
for (let i = 0; i < N; i++) {
  const r = 9 * Math.cbrt(Math.random());
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  pts.push(new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  ));
}

const nodePos = new Float32Array(N * 3);
pts.forEach((p, i) => {
  nodePos[i * 3] = p.x;
  nodePos[i * 3 + 1] = p.y;
  nodePos[i * 3 + 2] = p.z;
});
const nodeGeo = new THREE.BufferGeometry();
nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePos, 3));
net.add(new THREE.Points(
  nodeGeo,
  new THREE.PointsMaterial({ color: LIME, size: 0.14, transparent: true, opacity: 0.95 })
));

const linePos = [];
for (let i = 0; i < N; i++) {
  for (let j = i + 1; j < N; j++) {
    if (pts[i].distanceTo(pts[j]) < 3.4) {
      linePos.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
    }
  }
}
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linePos), 3));
net.add(new THREE.LineSegments(
  lineGeo,
  new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.35 })
));

// Wireframe knot
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.5, 0.42, 140, 18),
  new THREE.MeshBasicMaterial({ color: VIOLET, wireframe: true, transparent: true, opacity: 0.45 })
);
scene.add(knot);

function layout() {
  const wide = window.innerWidth / window.innerHeight > 1.1;
  knot.position.set(wide ? 4.6 : 0, wide ? 0 : -4, 3);
}
layout();

// Mouse and scroll
let mx = 0, my = 0, smx = 0, smy = 0, sScroll = 0;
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
    smx += (mx - smx) * 0.04;
    smy += (my - smy) * 0.04;
    sScroll += (scrollAmount() - sScroll) * 0.05;

    net.rotation.y = t * 0.05 + smx * 0.4 + sScroll * Math.PI * 2;
    net.rotation.x = smy * 0.25 + sScroll * 0.6;

    knot.rotation.x = t * 0.2;
    knot.rotation.y = t * 0.3;
    knot.position.y += (Math.sin(t) * 0.3 - knot.position.y * 0.0) * 0;

    camera.position.z = 14 - sScroll * 4;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  layout();
});