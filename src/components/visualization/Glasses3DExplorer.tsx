import { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { Eye, BookOpen, Volume2, ShieldAlert, Check, RotateCw } from 'lucide-react';

interface FeatureCard {
  id: string;
  title: string;
  category: string;
  desc: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  icon: typeof Eye;
}

const SUPPORTING_FEATURES: FeatureCard[] = [
  {
    id: 'obstacles',
    title: 'Deteksi Rintangan & Tangga',
    category: 'Visi Spasial & Keselamatan',
    desc: 'Sensor optik di jembatan kacamata secara terus-menerus memetakan penurunan ketinggian (tangga turun) dan objek setinggi kepala yang tidak terjangkau tongkat.',
    cameraPos: [0, 0.4, 4.2],
    targetPos: [0, 0.26, 1.2],
    icon: Eye,
  },
  {
    id: 'objects',
    title: 'Pengenalan Objek & Teks Sekitar',
    category: 'Bantuan Harian Mandiri',
    desc: 'Membantu mengenali barang belanjaan, nominal uang kertas Rupiah, label produk, dan tanda ruangan umum lewat pemrosesan visi instan.',
    cameraPos: [1.8, 1.2, 4.4],
    targetPos: [0, 0.15, 0.4],
    icon: BookOpen,
  },
  {
    id: 'audio',
    title: 'Panduan Navigasi & Audio Spasial',
    category: 'Konduksi Tulang Telinga',
    desc: 'Transduser audio terintegrasi di gagang kacamata menghantarkan suara langsung tanpa menutup lubang telinga, sehingga pendengaran sekitar tetap awas 100%.',
    cameraPos: [4.2, 0.7, 1.2],
    targetPos: [0.6, 0.2, 0.1],
    icon: Volume2,
  },
  {
    id: 'emergency',
    title: 'Peringatan Siaga & Kontak Keluarga',
    category: 'Keamanan Darurat',
    desc: 'Fitur keselamatan dan tombol darurat yang secara otomatis membagikan lokasi presisi ke keluarga saat pengguna membutuhkan bantuan segera.',
    cameraPos: [-4.2, 0.7, 1.2],
    targetPos: [-0.6, 0.2, 0.1],
    icon: ShieldAlert,
  },
];

function ModelScene({ activeFeature }: { activeFeature: FeatureCard }) {
  const groupRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);

  // Black frame material (Glossy deep obsidian acetate)
  const blackFrameMaterial = new THREE.MeshStandardMaterial({
    color: '#09090b',
    roughness: 0.2,
    metalness: 0.25,
  });

  // Metallic silver star pin accent
  const silverMaterial = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    metalness: 0.95,
    roughness: 0.1,
  });

  // Tinted translucent cyan physical glass lenses
  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    transmission: 0.82,
    opacity: 0.85,
    transparent: true,
    roughness: 0.08,
    metalness: 0.05,
    ior: 1.5,
    reflectivity: 0.8,
  });

  // Optical sensor camera lens material
  const cameraLensMaterial = new THREE.MeshStandardMaterial({
    color: '#0284c7',
    metalness: 0.95,
    roughness: 0.1,
  });

  // Smooth camera position transitions via GSAP when active feature changes
  useEffect(() => {
    if (!controlsRef.current) return;
    const camera = controlsRef.current.object;
    const target = controlsRef.current.target;

    gsap.to(camera.position, {
      x: activeFeature.cameraPos[0],
      y: activeFeature.cameraPos[1],
      z: activeFeature.cameraPos[2],
      duration: 1.0,
      ease: 'power2.inOut',
    });

    gsap.to(target, {
      x: activeFeature.targetPos[0],
      y: activeFeature.targetPos[1],
      z: activeFeature.targetPos[2],
      duration: 1.0,
      ease: 'power2.inOut',
      onUpdate: () => controlsRef.current?.update(),
    });
  }, [activeFeature]);

  // Subtle breathing idle float
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 1.4) * 0.035;
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={activeFeature.cameraPos} fov={36} />
      <OrbitControls
        ref={controlsRef}
        enableZoom={true}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={2.8}
        maxDistance={7.5}
      />

      {/* Studio Lighting Setup calibrated for high-contrast light background */}
      <ambientLight intensity={1.2} />
      <directionalLight position={[6, 9, 6]} intensity={1.8} />
      <directionalLight position={[-6, 4, -4]} intensity={0.9} color="#bae6fd" />
      <directionalLight position={[0, -2, 5]} intensity={0.4} color="#ffffff" />
      <pointLight position={[1, 3, 3]} intensity={0.8} />

      {/* 3D Black Smart Glasses Geometry */}
      <group ref={groupRef} scale={0.85} position={[0, -0.05, 0]}>
        
        {/* Bridge */}
        <mesh position={[0, 0.26, 1.2]} material={blackFrameMaterial}>
          <boxGeometry args={[0.42, 0.1, 0.1]} />
        </mesh>

        {/* Nose Pads */}
        <mesh position={[-0.18, 0.12, 1.16]}>
          <boxGeometry args={[0.06, 0.15, 0.06]} />
          <meshStandardMaterial color="#3f3f46" roughness={0.6} />
        </mesh>
        <mesh position={[0.18, 0.12, 1.16]}>
          <boxGeometry args={[0.06, 0.15, 0.06]} />
          <meshStandardMaterial color="#3f3f46" roughness={0.6} />
        </mesh>

        {/* Optical Sensor Camera Module at Center Bridge */}
        <mesh position={[0, 0.28, 1.26]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.28, 1.278]} rotation={[Math.PI / 2, 0, 0]} material={cameraLensMaterial}>
          <cylinderGeometry args={[0.025, 0.025, 0.01, 16]} />
        </mesh>

        {/* Left Eyewire Rim & Cyan Lens */}
        <group position={[0.82, 0.22, 1.2]}>
          <mesh position={[0, 0.42, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[1.22, 0.12, 0.1]} />
          </mesh>
          <mesh position={[0, -0.42, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[1.22, 0.12, 0.1]} />
          </mesh>
          <mesh position={[-0.6, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.12, 0.84, 0.1]} />
          </mesh>
          <mesh position={[0.6, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.12, 0.84, 0.1]} />
          </mesh>
          <mesh position={[0, 0, 0]} material={lensMaterial}>
            <boxGeometry args={[1.1, 0.74, 0.02]} />
          </mesh>
        </group>

        {/* Right Eyewire Rim & Cyan Lens */}
        <group position={[-0.82, 0.22, 1.2]}>
          <mesh position={[0, 0.42, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[1.22, 0.12, 0.1]} />
          </mesh>
          <mesh position={[0, -0.42, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[1.22, 0.12, 0.1]} />
          </mesh>
          <mesh position={[-0.6, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.12, 0.84, 0.1]} />
          </mesh>
          <mesh position={[0.6, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.12, 0.84, 0.1]} />
          </mesh>
          <mesh position={[0, 0, 0]} material={lensMaterial}>
            <boxGeometry args={[1.1, 0.74, 0.02]} />
          </mesh>
        </group>

        {/* Left Temple (Arm) extending backwards */}
        <group position={[1.44, 0.38, 0.05]}>
          <mesh position={[0, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.1, 0.16, 2.3]} />
          </mesh>
          <mesh position={[0, -0.15, -1.25]} rotation={[0.4, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.09, 0.14, 0.55]} />
          </mesh>
          <mesh position={[0.055, 0.02, 0.95]} rotation={[0, Math.PI / 2, 0]} material={silverMaterial}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 5]} />
          </mesh>
          <mesh position={[-0.04, -0.06, -0.6]}>
            <boxGeometry args={[0.04, 0.18, 0.35]} />
            <meshStandardMaterial color="#0284c7" metalness={0.8} />
          </mesh>
        </group>

        {/* Right Temple (Arm) extending backwards */}
        <group position={[-1.44, 0.38, 0.05]}>
          <mesh position={[0, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.1, 0.16, 2.3]} />
          </mesh>
          <mesh position={[0, -0.15, -1.25]} rotation={[0.4, 0, 0]} material={blackFrameMaterial}>
            <boxGeometry args={[0.09, 0.14, 0.55]} />
          </mesh>
          <mesh position={[-0.055, 0.02, 0.95]} rotation={[0, -Math.PI / 2, 0]} material={silverMaterial}>
            <cylinderGeometry args={[0.045, 0.045, 0.02, 5]} />
          </mesh>
          <mesh position={[0.04, -0.06, -0.6]}>
            <boxGeometry args={[0.04, 0.18, 0.35]} />
            <meshStandardMaterial color="#0284c7" metalness={0.8} />
          </mesh>
        </group>

      </group>
    </>
  );
}

export function Glasses3DExplorer() {
  const [activeFeature, setActiveFeature] = useState<FeatureCard>(SUPPORTING_FEATURES[0]);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-teal-800 text-xs font-bold uppercase tracking-wider">
            <span>Visualisasi 3D Interaktif</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Eksplorasi Fitur & Desain Kacamata 3D
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Pilih salah satu fitur di bawah untuk melihat animasi sudut fokus pada model 3D kacamata pintar Lentera.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200">
          <RotateCw className="w-3.5 h-3.5 text-teal-700 animate-spin duration-3000" />
          <span>Putar Bebas 360°</span>
        </div>
      </div>

      {/* Grid: Feature Cards on Left & 3D Canvas on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Feature Selector Cards */}
        <div className="lg:col-span-5 space-y-3">
          {SUPPORTING_FEATURES.map((item) => {
            const Icon = item.icon;
            const isSelected = item.id === activeFeature.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveFeature(item)}
                className={`w-full p-4.5 rounded-2xl text-left border transition-all cursor-pointer flex items-start gap-4 ${
                  isSelected
                    ? 'bg-teal-50/70 border-teal-600 shadow-xs ring-1 ring-teal-600/30'
                    : 'bg-slate-50/60 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors shadow-2xs ${
                    isSelected ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-teal-800 uppercase tracking-wide">
                      {item.category}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-teal-700" />}
                  </div>

                  <h4 className="font-bold text-slate-950 text-sm">{item.title}</h4>

                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: 3D Canvas on High-Contrast White/Light Background */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="relative w-full h-[400px] sm:h-[480px] bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#F1F5F9] rounded-2xl border border-slate-300 shadow-xs overflow-hidden flex items-center justify-center">
            
            {/* Top Focus Badge */}
            <div className="absolute top-4 left-4 z-10 pointer-events-none flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md text-slate-900 text-xs font-bold border border-slate-200 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
              <span>Fokus: {activeFeature.title}</span>
            </div>

            {/* Three.js Canvas */}
            <Canvas
              className="cursor-grab active:cursor-grabbing w-full h-full"
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <ModelScene activeFeature={activeFeature} />
            </Canvas>

            {/* Bottom Controls Hint */}
            <div className="absolute bottom-3 left-4 right-4 z-10 pointer-events-none flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Klik & seret untuk memutar kacamata</span>
              <span>Latar Terang Kontras Tinggi</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
