/**
 * controls.js — OrbitControls setup untuk glasses viewer (#viewer)
 * Satu renderer, satu scene, satu loop — tidak ada konflik dengan scene.js
 */
import * as THREE from 'three';
import { OrbitControls }  from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { loadGLB, fitModel } from './modelLoader.js';

const MODEL_PATH = '/models/kacamata.glb';

export function initViewer(wadah) {
  if (!wadah) return;

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  wadah.prepend(renderer.domElement);

  /* ── Scene ── */
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  /* ── Lights ── */
  const keyLight  = new THREE.DirectionalLight(0xfff8f0, 2.2);
  keyLight.position.set(4, 6, 5);
  const fillLight = new THREE.DirectionalLight(0xafddf1, 0.8);
  fillLight.position.set(-3, 2, -2);
  const rimLight  = new THREE.DirectionalLight(0xffffff, 0.6);
  rimLight.position.set(0, -4, -5);
  scene.add(keyLight, fillLight, rimLight);

  /* ── Camera ── */
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  /* ── Controls ── */
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping    = true;
  controls.dampingFactor    = 0.08;
  controls.enablePan        = false;
  controls.autoRotate       = !prefersReduced;
  controls.autoRotateSpeed  = 1.6;

  /* ── Loading UI ── */
  const loadingEl = document.createElement('div');
  loadingEl.className = 'glasses__loading';
  loadingEl.innerHTML = `
    <div class="glasses__loading-bar"><div class="glasses__loading-fill"></div></div>
    <span class="glasses__loading-text">Memuat model…</span>
  `;
  wadah.appendChild(loadingEl);

  let currentModel   = null;
  let mixer          = null;
  let baseDistance   = 7.8;

  function setDistance(d) {
    baseDistance          = d;
    controls.minDistance  = d * 0.55;
    controls.maxDistance  = d * 1.9;
    camera.position.set(0.55, 0.24, 0.80).setLength(d);
    controls.target.set(0, 0, 0);
    controls.update();
  }

  function resize() {
    const w = wadah.clientWidth, h = wadah.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dist = 7.8 * Math.max(1, 1.25 / camera.aspect);
    setDistance(dist);
  }

  new ResizeObserver(resize).observe(wadah);
  resize();

  /* ── Muat GLB ── */
  loadGLB(
    MODEL_PATH,
    (pct) => {
      const fill = loadingEl.querySelector('.glasses__loading-fill');
      if (fill) fill.style.width = pct + '%';
      const txt = loadingEl.querySelector('.glasses__loading-text');
      if (txt) txt.textContent = `Memuat model… ${pct}%`;
    }
  )
  .then(({ scene: modelScene, animations }) => {
    loadingEl.remove();

    fitModel(modelScene, 4);
    scene.add(modelScene);
    currentModel = modelScene;

    // Jalankan animasi bawaan GLB jika ada
    if (animations.length > 0) {
      mixer = new THREE.AnimationMixer(modelScene);
      animations.forEach(clip => mixer.clipAction(clip).play());
    }

    console.log('[Lentera] GLB berhasil dimuat:', MODEL_PATH);
  })
  .catch((err) => {
    // Model tidak ditemukan — tampilkan pesan, jangan crash
    const fill = loadingEl.querySelector('.glasses__loading-fill');
    if (fill) fill.style.background = '#c08a42';
    const txt = loadingEl.querySelector('.glasses__loading-text');
    if (txt) txt.textContent = 'Model belum tersedia. Taruh kacamata.glb di public/models/';
    console.warn('[Lentera] GLB tidak ditemukan di', MODEL_PATH, '—', err.message ?? err);
  });

  /* ── Tombol panel ── */
  const tombolWarna = wadah.querySelectorAll('.warna');
  tombolWarna.forEach(btn =>
    btn.addEventListener('click', () => {
      if (currentModel) {
        currentModel.traverse(obj => {
          if (obj.isMesh) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach(m => { if (m.color) m.color.set(btn.dataset.warna); });
          }
        });
      }
      tombolWarna.forEach(b => b.classList.toggle('is-active', b === btn));
    })
  );

  const tombolPutar = document.getElementById('putar');
  if (tombolPutar) {
    tombolPutar.textContent = controls.autoRotate ? 'Jeda' : 'Putar';
    tombolPutar.addEventListener('click', () => {
      controls.autoRotate = !controls.autoRotate;
      tombolPutar.textContent = controls.autoRotate ? 'Jeda' : 'Putar';
    });
  }

  const tombolReset = document.getElementById('reset');
  if (tombolReset) {
    tombolReset.addEventListener('click', () => {
      setDistance(baseDistance);
    });
  }

  /* ── Render loop ── */
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);
    controls.update();
    renderer.render(scene, camera);
  });
}
