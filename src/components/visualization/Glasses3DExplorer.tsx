import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Eye, BookOpen, Volume2, ShieldAlert, Check, RotateCw } from 'lucide-react';

interface FeatureCard {
  id: string; title: string; category: string; desc: string;
  cameraPos: [number, number, number]; targetPos: [number, number, number];
  icon: typeof Eye;
}
const SUPPORTING_FEATURES: FeatureCard[] = [
  { id:'obstacles', title:'Deteksi Rintangan & Tangga', category:'Visi Spasial & Keselamatan',
    desc:'Sensor optik memetakan penurunan ketinggian, tangga, dan objek setinggi kepala yang tidak terjangkau tongkat.',
    cameraPos:[0,0.5,5.8], targetPos:[0,0,0], icon:Eye },
  { id:'objects', title:'Pengenalan Objek & Teks Sekitar', category:'Bantuan Harian Mandiri',
    desc:'Mengenali barang, nominal uang Rupiah, label produk, dan tanda ruangan melalui pemrosesan visi.',
    cameraPos:[1.2,1.1,5.8], targetPos:[0,0,0], icon:BookOpen },
  { id:'audio', title:'Panduan Navigasi & Audio Spasial', category:'Audio & Navigasi',
    desc:'Panduan suara membantu pengguna memahami arah tanpa menutup pendengaran dari lingkungan sekitar.',
    cameraPos:[4.8,0.7,2.2], targetPos:[0,0,0], icon:Volume2 },
  { id:'emergency', title:'Peringatan Siaga & Kontak Keluarga', category:'Keamanan Darurat',
    desc:'Fitur keselamatan untuk membantu pengguna meminta bantuan ketika diperlukan.',
    cameraPos:[-4.8,0.7,2.2], targetPos:[0,0,0], icon:ShieldAlert },
];

function LoadedGlb({ onReady, frameColor }: { onReady: (value: boolean) => void; frameColor: string | null }) {
  const [model, setModel] = useState<THREE.Group | null>(null);
  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    loader.load('/models/kacamata.glb', (gltf) => {
      if (!active) return;
      const object = gltf.scene;
      const box = new THREE.Box3().setFromObject(object);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      object.position.sub(center);
      object.scale.setScalar(3.5 / maxDim);
      setModel(object);
      onReady(true);
      if (gltf.animations.length) {
        const mixer = new THREE.AnimationMixer(object);
        gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
        (object as THREE.Group & { userData: { mixer?: THREE.AnimationMixer } }).userData.mixer = mixer;
      }
    }, undefined, () => { if (active) onReady(false); });
    return () => { active = false; };
  }, [onReady]);
  useEffect(() => {
    if (!model || !frameColor) return;
    model.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach((material) => {
        if ('color' in material && material.color instanceof THREE.Color) material.color.set(frameColor);
      });
    });
  }, [model, frameColor]);
  useFrame((_, delta) => {
    const mixer = model?.userData.mixer as THREE.AnimationMixer | undefined;
    mixer?.update(delta);
  });
  return model ? <primitive object={model} /> : null;
}

function GlassesScene({ activeFeature, autoRotate, onReady, frameColor }: {
  activeFeature: FeatureCard; autoRotate: boolean; onReady: (value: boolean) => void; frameColor: string | null;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(...activeFeature.cameraPos);
    controls.current?.target.set(...activeFeature.targetPos);
    controls.current?.update();
  }, [activeFeature, camera]);
  return <>
    <ambientLight intensity={1.4} />
    <directionalLight position={[5,8,6]} intensity={2.2} />
    <directionalLight position={[-5,3,-4]} intensity={1.1} color="#b9e6ef" />
    <directionalLight position={[0,-3,5]} intensity={0.55} />
    <OrbitControls ref={controls} enablePan={false} enableDamping dampingFactor={0.08}
      autoRotate={autoRotate} autoRotateSpeed={1.2} minDistance={2.5} maxDistance={10} />
    <LoadedGlb onReady={onReady} frameColor={frameColor} />
  </>;
}

export function Glasses3DExplorer() {
  const [activeFeature, setActiveFeature] = useState(SUPPORTING_FEATURES[0]);
  const [autoRotate, setAutoRotate] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [frameColor, setFrameColor] = useState<string | null>(null);
  const [viewerKey, setViewerKey] = useState(0);
  const readyHandler = useCallback((value: boolean) => setModelReady(value), []);
  return <div className="glass-panel rounded-3xl p-6 sm:p-8 lg:p-10 space-y-8">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-amber-900/10">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wider">Visualisasi 3D Interaktif</div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">Eksplorasi Fitur & Desain Kacamata 3D</h3>
        <p className="text-sm text-slate-600 leading-relaxed max-w-xl">Pilih fitur untuk melihat model kacamata dari beberapa sudut. Seret untuk memutar dan gunakan scroll untuk zoom.</p>
      </div>
      <button type="button" className="liquid-button inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
        onClick={() => setAutoRotate(v => !v)}><RotateCw className="w-4 h-4" />{autoRotate ? 'Jeda putaran' : 'Putar otomatis'}</button>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-5 space-y-3">
        {SUPPORTING_FEATURES.map(item => {
          const Icon=item.icon, selected=item.id===activeFeature.id;
          return <button key={item.id} type="button" onClick={()=>setActiveFeature(item)}
            className={`liquid-button w-full p-4 rounded-2xl text-left border flex items-start gap-4 ${selected?'bg-amber-50/80 border-amber-700/50 shadow-sm':'bg-white/45 border-white/70 hover:bg-white/75'}`}>
            <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${selected?'bg-amber-800 text-white':'bg-white/80 text-amber-900'}`}><Icon className="w-5 h-5"/></span>
            <span className="space-y-1 flex-1"><span className="flex items-center justify-between text-[11px] font-bold text-amber-800 uppercase tracking-wide">{item.category}{selected&&<Check className="w-4 h-4"/>}</span>
            <span className="block font-bold text-slate-950 text-sm">{item.title}</span><span className="block text-xs text-slate-600 leading-relaxed font-normal">{item.desc}</span></span>
          </button>;
        })}
      </div>
      <div className="lg:col-span-7">
        <div className="relative w-full h-[400px] sm:h-[480px] rounded-2xl border border-white/80 overflow-hidden bg-gradient-to-br from-[#fffdf9] via-[#f4eee5] to-[#e9dfd1] shadow-inner">
          <div className="absolute top-4 left-4 z-10 pointer-events-none flex items-center gap-2 px-3 py-2 rounded-xl bg-white/75 backdrop-blur-xl text-slate-900 text-xs font-bold border border-white/80">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"/><span>Fokus: {activeFeature.title}</span>
          </div>
          <Canvas key={viewerKey} camera={{position:[0,0.5,5.8],fov:36}} gl={{antialias:true,alpha:true,powerPreference:'high-performance'}}>
            <GlassesScene activeFeature={activeFeature} autoRotate={autoRotate} onReady={readyHandler} frameColor={frameColor}/>
          </Canvas>
          {!modelReady && <div className="absolute inset-0 z-[1] flex items-end justify-center pb-16 pointer-events-none">
            <div className="px-4 py-3 rounded-xl bg-white/80 border border-white/90 backdrop-blur-lg text-center shadow-sm">
              <p className="text-sm font-semibold text-slate-800">Menunggu model 3D</p>
              <p className="text-xs text-slate-600 mt-1">Masukkan <b>kacamata.glb</b> ke folder <b>public/models/</b></p>
            </div>
          </div>}
          <div className="absolute bottom-3 left-4 right-4 z-10 pointer-events-none flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Drag untuk memutar · Scroll untuk zoom</span><span>GLB Viewer</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Warna frame</span>
            {['#171717','#80552f','#c0c0c0','#d6b36a'].map((color) => <button key={color} type="button" aria-label={`Ubah warna model ${color}`} onClick={() => setFrameColor(color)} className="w-6 h-6 rounded-full border-2 border-white shadow" style={{backgroundColor:color}} />)}
            <button type="button" className="liquid-button rounded-full px-3 py-1.5 border border-white/80 bg-white/60 font-semibold" onClick={() => { setFrameColor(null); setViewerKey(v => v + 1); }}>Reset model</button>
          </div>
          <span>Lokasi model: public/models/kacamata.glb</span>
        </div>
      </div>
    </div>
  </div>;
}
