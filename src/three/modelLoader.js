/**
 * modelLoader.js — GLTFLoader wrapper untuk Lentera
 * Memuat model GLB dari public/models/kacamata.glb
 * Fallback: pesan error yang jelas, bukan geometri dummy
 */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import * as THREE from 'three';

const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/';

/**
 * Muat file GLB dan kembalikan Promise<THREE.Group>
 * @param {string} path  — relatif dari root HTML, cth: 'public/models/kacamata.glb'
 * @param {function} onProgress — callback(percent:number)
 * @returns {Promise<{scene: THREE.Group, animations: THREE.AnimationClip[]}>}
 */
export function loadGLB(path, onProgress) {
  const draco = new DRACOLoader();
  draco.setDecoderPath(DRACO_PATH);

  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  return new Promise((resolve, reject) => {
    loader.load(
      path,
      (gltf) => {
        draco.dispose();
        resolve({ scene: gltf.scene, animations: gltf.animations ?? [] });
      },
      (xhr) => {
        if (xhr.total > 0 && onProgress) {
          onProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        draco.dispose();
        reject(err);
      }
    );
  });
}

/**
 * Pusatkan, skalakan, dan posisikan model agar pas di viewport viewer
 * @param {THREE.Group} model
 * @param {number} targetSize — lebar target dalam unit Three.js (default 4)
 * @returns {{ center: THREE.Vector3, scale: number, size: THREE.Vector3 }}
 */
export function fitModel(model, targetSize = 4) {
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size   = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const scale  = targetSize / maxDim;

  model.position.sub(center);
  model.scale.setScalar(scale);

  return { center, scale, size };
}
