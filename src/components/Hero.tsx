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
  manualActive,
  manualRotation,
}: {
  scrollRef: React.MutableRefObject<number>;
  reduceMotion: boolean;
  onLoaded: () => void;
  manualActive: boolean;
  manualRotation: React.MutableRefObject<{ yaw: number; pitch: number }>;
}) {
  const { scene } = useGLTF('/models/sneaker.glb');
  const groupRef = useRef<THREE.Group>(null);
  const { size } = useThree();
  const manualActiveRef = useRef(manualActive);
  const displayedYawRef = useRef(0.15);
  const displayedPitchRef = useRef(-0.08);
  const automaticYawRef = useRef(0);

  useEffect(() => {
    manualActiveRef.current = manualActive;
  }, [manualActive]);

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

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const scroll = scrollRef.current;
    if (!manualActiveRef.current && !reduceMotion) {
      automaticYawRef.current += delta * 0.16;
    }
    const targetYaw =
      (manualActiveRef.current ? manualRotation.current.yaw : 0.15 + automaticYawRef.current) +
      scroll * 0.55;
    const targetPitch =
      (manualActiveRef.current ? manualRotation.current.pitch : -0.08) + scroll * 0.12;
    const smoothing = 1 - Math.exp(-delta * 18);
    displayedYawRef.current = THREE.MathUtils.lerp(
      displayedYawRef.current,
      targetYaw,
      smoothing
    );
    displayedPitchRef.current = THREE.MathUtils.lerp(
      displayedPitchRef.current,
      targetPitch,
      smoothing
    );
    groupRef.current.position.x =
      size.width < 768 ? 0 : size.width < 1024 ? 0.35 : 0.65;
    groupRef.current.position.y =
      size.width < 768 ? 0.15 : -0.05 + (reduceMotion ? 0 : Math.sin(t * 1.15) * 0.08);
    groupRef.current.rotation.y = displayedYawRef.current;
    groupRef.current.rotation.x = displayedPitchRef.current;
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
  manualActive,
  manualRotation,
}: {
  scrollRef: React.MutableRefObject<number>;
  reduceMotion: boolean;
  onLoaded: () => void;
  manualActive: boolean;
  manualRotation: React.MutableRefObject<{ yaw: number; pitch: number }>;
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
          manualActive={manualActive}
          manualRotation={manualRotation}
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
  const [isDragging, setIsDragging] = useState(false);
  const [manualActive, setManualActive] = useState(false);
  const scrollRef = useRef(0);
  const manualRotationRef = useRef({ yaw: 0.15, pitch: -0.08 });
  const dragPointerRef = useRef({ x: 0, y: 0, dragging: false });
  const lastTouchTapRef = useRef(0);
  const manualActiveRef = useRef(false);

  useEffect(() => {
    manualActiveRef.current = manualActive;
  }, [manualActive]);

  const toggleManualActive = () => {
    const next = !manualActiveRef.current;
    manualActiveRef.current = next;
    setManualActive(next);
  };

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

      <div className="container-x pointer-events-none relative z-20 h-full">
        <div className="flex h-full items-center">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-auto w-full pt-20 md:w-[44%]"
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
        <div
          className="absolute inset-0 z-10 md:left-[30%]"
          style={{
            cursor: isDragging ? 'grabbing' : manualActive ? 'grab' : 'default',
            touchAction: 'none',
          }}
          onDoubleClick={toggleManualActive}
          onPointerDown={(event) => {
            if (event.pointerType === 'touch') {
              const now = performance.now();
              if (now - lastTouchTapRef.current < 320) {
                toggleManualActive();
                lastTouchTapRef.current = 0;
                return;
              }
              lastTouchTapRef.current = now;
            }
            if (!manualActiveRef.current) return;
            dragPointerRef.current = { x: event.clientX, y: event.clientY, dragging: true };
            setIsDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!dragPointerRef.current.dragging || !manualActiveRef.current) return;
            const dx = event.clientX - dragPointerRef.current.x;
            const dy = event.clientY - dragPointerRef.current.y;
            dragPointerRef.current.x = event.clientX;
            dragPointerRef.current.y = event.clientY;
            manualRotationRef.current.yaw += dx * 0.012;
            manualRotationRef.current.pitch += dy * 0.012;
          }}
          onPointerUp={(event) => {
            dragPointerRef.current.dragging = false;
            setIsDragging(false);
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }
          }}
          onPointerCancel={() => {
            dragPointerRef.current.dragging = false;
            setIsDragging(false);
          }}
        >
          <p className="pointer-events-none absolute left-1/2 top-[18%] z-10 w-[min(90%,32rem)] -translate-x-1/2 text-center text-xs font-medium tracking-wide text-[#344641] sm:text-sm">
            Double-click and drag the sneaker in any direction to explore its complete 360&deg; view.
          </p>
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 0, 7], fov: 38 }}
            shadows
            gl={{ antialias: true, alpha: true }}
            style={{ touchAction: 'none' }}
          >
            <Scene
              scrollRef={scrollRef}
              reduceMotion={reduceMotion}
              onLoaded={() => setModelReady(true)}
              manualActive={manualActive}
              manualRotation={manualRotationRef}
            />
          </Canvas>
          {manualActive && (
            <div className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 rounded-full border border-white/50 bg-[#172421]/75 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
              Manual rotation on
            </div>
          )}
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
