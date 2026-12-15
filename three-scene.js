// Titik awal Three.js — belum ada animasi konten, hanya renderer + loop siap pakai.
// Mount point di HTML:
//   #three-bg     -> canvas latar penuh halaman  (data-three="background")
//   #three-stage  -> kotak panggung fitur         (data-three="stage")
//   [data-three="glasses"] -> pembungkus gambar kacamata (bisa diganti model 3D)
// Elemen DOM yang siap dianimasikan memakai atribut data-anim="...".
import * as THREE from 'three';

const canvas = document.getElementById('three-bg');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.z = 8;

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// Tambahkan objek ke `scene` di sini, lalu update di dalam tick().
function tick(t) {
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

export { THREE, scene, camera, renderer };
