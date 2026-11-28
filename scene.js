import * as THREE from "three";

const PINK = 0xff2fd6, CYAN = 0x2fe9ff, PURPLE = 0x7c3cff, BG = 0x0a0220;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("bg");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(BG);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(BG, 0.011);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(0, 4, 12);

// Grid floor
const grid = new THREE.GridHelper(300, 150, PINK, PURPLE);
grid.material.transparent = true;
grid.material.opacity = 0.4;
scene.add(grid);

// Glowing windows texture
function makeWindows() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#0b0620";
  g.fillRect(0, 0, 64, 128);
  const cols = ["#ff2fd6", "#2fe9ff", "#ffd35a", "#7c3cff"];
  for (let y = 6; y < 124; y += 12) {
    for (let x = 6; x < 58; x += 12) {
      if (Math.random() < 0.55) {
        g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        g.fillRect(x, y, 6, 6);
      }
    }
  }
  return c;
}

// City towers
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const edgeGeo = new THREE.EdgesGeometry(boxGeo);
for (let i = 0; i < 160; i++) {
  const h = 4 + Math.random() * 20;
  const w = 1.2 + Math.random() * 2;
  const side = Math.random() < 0.5 ? -1 : 1;

  const tex = new THREE.CanvasTexture(makeWindows());
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(Math.max(1, Math.round(w / 1.5)), Math.max(1, Math.round(h / 4)));

  const tower = new THREE.Group();
  tower.add(new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ map: tex })));
  tower.add(new THREE.LineSegments(
    edgeGeo,
    new THREE.LineBasicMaterial({ color: Math.random() < 0.5 ? PINK : CYAN })
  ));
  tower.scale.set(w, h, w);
  tower.position.set(side * (7 + Math.random() * 26), h / 2, 15 - Math.random() * 145);
  scene.add(tower);
}

// Neon sun
function makeSun() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#ffd35a");
  grad.addColorStop(0.5, "#ff2fd6");
  grad.addColorStop(1, "#7c3cff");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(128, 128, 126, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 7; i++) g.fillRect(0, 140 + i * 16, 256, 3 + i * 1.5);
  return c;
}
const sun = new THREE.Mesh(
  new THREE.PlaneGeometry(55, 55),
  new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(makeSun()),
    transparent: true,
    opacity: 0.8,
    fog: false,
  })
);
sun.position.set(10, 18, -118);
scene.add(sun);

// Light beams
for (let i = 0; i < 14; i++) {
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 60, 8),
    new THREE.MeshBasicMaterial({ color: i % 2 ? PINK : CYAN, transparent: true, opacity: 0.5 })
  );
  beam.position.set((Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 20), 30, 10 - Math.random() * 100);
  scene.add(beam);
}

// Cars with glowing lights
const cars = [];
const lanes = [-5, -3, 3, 5];
for (let i = 0; i < 50; i++) {
  const car = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.18, 1.4),
    new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? PINK : CYAN })
  );
  car.position.set(lanes[i % 4], 0.25, 12 - Math.random() * 140);
  car.userData.speed = (0.08 + Math.random() * 0.12) * (lanes[i % 4] < 0 ? -1 : 1);
  scene.add(car);
  cars.push(car);
}

// Hologram core with rings
const core = new THREE.Group();
core.position.set(4.5, 4, 2);
core.add(new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.8, 1),
  new THREE.MeshBasicMaterial({ color: CYAN, wireframe: true, transparent: true, opacity: 0.9, fog: false })
));
const rings = [];
[2.8, 3.5].forEach((r, i) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(r, 0.03, 16, 120),
    new THREE.MeshBasicMaterial({ color: i ? PINK : PURPLE, fog: false })
  );
  ring.rotation.x = Math.PI / 2.5 + i;
  core.add(ring);
  rings.push(ring);
});
scene.add(core);

// Particles
const count = 1500;
const pos = new Float32Array(count * 3);
for (let i = 0; i < count; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 70;
  pos[i * 3 + 1] = Math.random() * 28;
  pos[i * 3 + 2] = 15 - Math.random() * 130;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
scene.add(new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({ color: CYAN, size: 0.07, transparent: true, opacity: 0.8 })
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
    core.position.y = 4 + Math.sin(t) * 0.25;
    rings[0].rotation.z = t * 0.6;
    rings[1].rotation.z = -t * 0.5;

    const targetZ = 12 - scrollAmount() * 60;
    camera.position.z += (targetZ - camera.position.z) * 0.05;
    camera.position.x += (mx * 1.5 - camera.position.x) * 0.03;
    camera.position.y += (4 - my * 0.8 - camera.position.y) * 0.03;

    cars.forEach((car) => {
      car.position.z += car.userData.speed;
      if (car.position.z > camera.position.z + 12) car.position.z = camera.position.z - 130;
      if (car.position.z < camera.position.z - 130) car.position.z = camera.position.z + 12;
    });
  }

  core.position.z = camera.position.z - 10;
  sun.position.z = camera.position.z - 130;
  camera.lookAt(camera.position.x * 0.3, 3, camera.position.z - 15);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 3D tilt on cards
document.querySelectorAll(".tilt").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    if (reduceMotion) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "perspective(800px) rotateX(0) rotateY(0)";
  });
});

// Fade-in on scroll
if (!reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("show");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".card, .profile").forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });
}