/**
 * scene.js — Lentera background Three.js scene
 * Target: canvas#three-bg (full-page, behind content)
 * Runtime: browser ESM via importmap (three@0.160.0)
 */
import * as THREE from 'three';

const canvas = document.getElementById('three-bg');
if (!canvas) throw new Error('[Lentera] #three-bg canvas not found');

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.z = 8;

// Soft ambient particles — subtle warm-tone dots drifting slowly
const GEO = new THREE.BufferGeometry();
const COUNT = 120;
const pos = new Float32Array(COUNT * 3);
const speeds = new Float32Array(COUNT);
for (let i = 0; i < COUNT; i++) {
  pos[i * 3]     = (Math.random() - 0.5) * 20;
  pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
  pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
  speeds[i]      = 0.08 + Math.random() * 0.14;
}
GEO.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const MAT = new THREE.PointsMaterial({
  size: 0.045,
  color: 0xc08a42,
  transparent: true,
  opacity: 0.28,
  sizeAttenuation: true,
});
const particles = new THREE.Points(GEO, MAT);
scene.add(particles);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const reduceMql = matchMedia('(prefers-reduced-motion: reduce)');
let raf = 0;

function tick(t) {
  const positions = GEO.attributes.position.array;
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3 + 1] += speeds[i] * 0.004;
    if (positions[i * 3 + 1] > 7) positions[i * 3 + 1] = -7;
  }
  GEO.attributes.position.needsUpdate = true;
  particles.rotation.y = t * 0.00003;
  renderer.render(scene, camera);
  if (!reduceMql.matches) {
    raf = requestAnimationFrame(tick);
  }
}

if (reduceMql.matches) {
  renderer.render(scene, camera);
} else {
  raf = requestAnimationFrame(tick);
}

reduceMql.addEventListener('change', () => {
  if (reduceMql.matches) {
    cancelAnimationFrame(raf);
    renderer.render(scene, camera);
  } else {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
});

addEventListener('pagehide', () => cancelAnimationFrame(raf));

export { THREE, scene, camera, renderer };
