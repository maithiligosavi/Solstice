import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, useGLTF } from '@react-three/drei';
import { ArrowRight, Feather, ShieldCheck, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import flatsFallback from '../assets/flats.jpg';

interface HeroProps {
  onNavigate?: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean }
  ) => void;
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function Sneaker({
  scrollRef,
  reduceMotion,
  onLoaded,
}: {
  scrollRef: React.MutableRefObject<number>;
  reduceMotion: boolean;
  onLoaded: () => void;
}) {
  const { scene } = useGLTF('/models/sneaker.glb');
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const model = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    const dimensions = box.getSize(new THREE.Vector3());
    const scale = 3.25 / Math.max(dimensions.x, dimensions.y, dimensions.z);

    clone.position.copy(center).multiplyScalar(-scale);
    clone.scale.setScalar(scale);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    onLoaded();
  }, [onLoaded]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const scroll = scrollRef.current;
    groupRef.current.position.x =
      size.width < 768 ? 0 : size.width < 1024 ? 0.35 : 0.65;
    groupRef.current.position.y =
      size.width < 768 ? 0.15 : -0.05 + (reduceMotion ? 0 : Math.sin(t * 1.15) * 0.08);
    groupRef.current.rotation.y =
      (reduceMotion ? 0.15 : 0.15 + t * 0.16) + scroll * 0.55;
    groupRef.current.rotation.x = -0.08 + scroll * 0.12;
  });

  return (
    <group ref={groupRef}>
      <primitive object={model} />
    </group>
  );
}

function Scene({
  scrollRef,
  reduceMotion,
  onLoaded,
}: {
  scrollRef: React.MutableRefObject<number>;
  reduceMotion: boolean;
  onLoaded: () => void;
}) {
  return (
    <>
      <ambientLight intensity={1.2} />
      <hemisphereLight args={[0xfaf7ef, 0x263238, 1.6]} />
      <directionalLight
        position={[5, 8, 6]}
        intensity={3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <Suspense fallback={null}>
        <Sneaker
          scrollRef={scrollRef}
          reduceMotion={reduceMotion}
          onLoaded={onLoaded}
        />
      </Suspense>
      <ContactShadows
        position={[0, -1.82, 0]}
        opacity={0.38}
        scale={7}
        blur={2.6}
        far={4}
      />
    </>
  );
}

const features = [
  { icon: Sparkles, title: 'Premium materials', text: 'Refined texture and finish' },
  { icon: Feather, title: 'Lightweight', text: 'Effortless everyday wear' },
  { icon: ShieldCheck, title: 'All-day comfort', text: 'Cushioned, flexible support' },
];

export default function Hero({ onNavigate }: HeroProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [webGL, setWebGL] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollRef = useRef(0);

  useEffect(() => {
    setWebGL(hasWebGL());
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const progress = THREE.MathUtils.clamp(window.scrollY / max, 0, 1);
      scrollRef.current = progress;
      setScrollProgress(progress);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  const background = reduceMotion
    ? 'linear-gradient(120deg, #e9e2d5 0%, #bac8c4 100%)'
    : `linear-gradient(120deg,
        rgb(${226 - scrollProgress * 18}, ${219 - scrollProgress * 8}, ${204 - scrollProgress * 6}) 0%,
        rgb(${172 - scrollProgress * 28}, ${194 - scrollProgress * 28}, ${190 - scrollProgress * 22}) 100%)`;

  const goShop = () => {
    if (onNavigate) onNavigate('/shop');
    else window.location.assign('/shop');
  };

  return (
    <section
      id="home"
      className="relative min-h-[620px] h-[100svh] max-h-[920px] w-full overflow-hidden"
      style={{ background }}
      aria-label="Featured sneaker"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_48%,rgba(255,255,255,.58),transparent_28%)]" />

      <div className="container-x relative z-20 h-full">
        <div className="flex h-full items-center">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full pt-20 md:w-[44%]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#3f514d]">
              Solstice / New silhouette
            </p>
            <h1 className="mt-5 max-w-xl font-display text-5xl font-bold leading-[0.92] tracking-tightest text-[#172421] sm:text-6xl lg:text-7xl">
              Move with
              <span className="block italic text-[#596e69]">intent.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#344641] sm:text-lg">
              A considered sneaker made for comfort, expression, and every day in motion.
            </p>
            <button
              type="button"
              onClick={goShop}
              className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#172421] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#172421]/15 transition-transform hover:-translate-y-0.5"
            >
              Shop Collection
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>
        </div>
      </div>

      {webGL ? (
        <div className="absolute inset-0 z-10 md:left-[30%]">
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 7], fov: 38 }}
            shadows
            gl={{ antialias: true, alpha: true }}
          >
            <Scene
              scrollRef={scrollRef}
              reduceMotion={reduceMotion}
              onLoaded={() => setModelReady(true)}
            />
          </Canvas>
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0 top-20 z-10 flex items-center justify-center md:left-[38%] md:top-16">
          <img
            src={flatsFallback}
            alt="Footwear collection"
            className="h-[60%] w-[70%] rounded-[2rem] object-cover shadow-2xl"
          />
        </div>
      )}

      {webGL && !modelReady && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-[#dcd5c7]/70 backdrop-blur-sm">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#172421]/20 border-t-[#172421]" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#172421]">
              Loading sneaker
            </p>
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-5 z-20 hidden justify-center md:flex">
        <div className="flex gap-2 rounded-2xl border border-white/40 bg-white/35 px-3 py-2 backdrop-blur-md">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex min-w-[150px] items-center gap-2 px-3 py-1">
              <Icon className="h-4 w-4 shrink-0 text-[#344641]" />
              <div>
                <p className="text-xs font-bold text-[#172421]">{title}</p>
                <p className="text-[10px] text-[#49605b]">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

useGLTF.preload('/models/sneaker.glb');
