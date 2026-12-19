import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CoffeeCupModel } from '../three/CoffeeCupModel';
import {
  CAMERA_PRESETS,
  CUP_DRINKS,
  CUP_FINISHES,
  LATTE_ART_OPTIONS,
  LIGHTING_MOODS,
  type CameraPresetId,
  type CupDrinkId,
  type CupFinishId,
  type LatteArtId,
  type LightingMoodId,
} from '../data/coffeeData';
import { PauseIcon, PlayIcon } from './Icons';

interface CoffeeHero3DProps {
  drinkId: CupDrinkId;
  finishId: CupFinishId;
  onSelectDrink: (id: CupDrinkId) => void;
  onSelectFinish: (id: CupFinishId) => void;
  onOrderCup: (drinkId: CupDrinkId) => void;
}

const CAMERA_POSITIONS: Record<CameraPresetId, [number, number, number]> = {
  hero: [0.35, 1.35, 5.1],
  top: [0.0, 4.45, 0.9],
  side: [4.85, 0.72, 0.95],
};

const TARGET_POS = new THREE.Vector3(0, 0.05, 0);

function CameraRig({
  preset,
  controlsRef,
  userMoved,
  onArrived,
}: {
  preset: CameraPresetId | null;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  userMoved: boolean;
  onArrived: () => void;
}) {
  const { camera } = useThree();
  const goalVec = useRef(new THREE.Vector3());

  useFrame((_, rawDelta) => {
    if (!preset || userMoved) return;
    const delta = Math.min(rawDelta, 0.1);
    const coords = CAMERA_POSITIONS[preset];
    goalVec.current.set(coords[0], coords[1], coords[2]);

    camera.position.lerp(goalVec.current, 1 - Math.exp(-5.2 * delta));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(TARGET_POS, 1 - Math.exp(-5.2 * delta));
      controlsRef.current.update();
    }

    if (camera.position.distanceTo(goalVec.current) < 0.04) {
      onArrived();
    }
  });

  return null;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticCupFallback({ drinkLabel }: { drinkLabel: string }) {
  return (
    <div className="hero-3d-fallback" role="img" aria-label={`Pratinjau foto ${drinkLabel}`}>
      <img
        src="./images/drink-cappuccino.jpg"
        alt={`Cangkir kopi ${drinkLabel}`}
        width={480}
        height={480}
        fetchPriority="high"
      />
      <p className="hero-3d-fallback-note">
        Tampilan 3D tidak tersedia di browser ini. Menampilkan foto studio.
      </p>
    </div>
  );
}

export function CoffeeHero3D({
  drinkId,
  finishId,
  onSelectDrink,
  onSelectFinish,
  onOrderCup,
}: CoffeeHero3DProps) {
  const [contextLost, setContextLost] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [studioExpanded, setStudioExpanded] = useState(false);

  const [latteArt, setLatteArt] = useState<LatteArtId>('tulip');
  const [showSleeve, setShowSleeve] = useState(false);
  const [showBeans, setShowBeans] = useState(true);
  const [lightingMood, setLightingMood] = useState<LightingMoodId>('bar');
  const [activeCameraPreset, setActiveCameraPreset] = useState<CameraPresetId>('hero');
  const [transitionPreset, setTransitionPreset] = useState<CameraPresetId | null>(null);

  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const activeDrink = CUP_DRINKS.find((d) => d.id === drinkId) ?? CUP_DRINKS[0];
  const reduceMotion = prefersReduced || motionPaused;
  const isMorning = lightingMood === 'morning';

  const handleSelectCamera = (preset: CameraPresetId) => {
    setActiveCameraPreset(preset);
    setTransitionPreset(preset);
  };

  return (
    <div className="hero-3d-shell" aria-label="Studio gelas kopi 3D interaktif">
      <div className="hero-watermark" aria-hidden="true">
        <span>Caffeine</span>
        <span>Caffeine</span>
        <span>Caffeine</span>
      </div>

      <div className="hero-canvas-stage">
        {contextLost ? (
          <StaticCupFallback drinkLabel={activeDrink.label} />
        ) : (
          <CanvasErrorBoundary fallback={<StaticCupFallback drinkLabel={activeDrink.label} />}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: CAMERA_POSITIONS.hero, fov: 36 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                const canvas = gl.domElement;
                canvas.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                  setContextLost(true);
                });
                canvas.addEventListener('webglcontextrestored', () => {
                  setContextLost(false);
                });
              }}
            >
              <ambientLight
                intensity={isMorning ? 0.72 : 0.48}
                color={isMorning ? '#FFF8EE' : '#F7E8D2'}
              />
              <directionalLight
                position={isMorning ? [5.2, 7.0, 3.6] : [4.2, 6.2, 4.8]}
                intensity={isMorning ? 2.5 : 2.1}
                color={isMorning ? '#FFF9ED' : '#FFE8C8'}
                castShadow
                shadow-mapSize={[1024, 1024]}
              />
              <directionalLight
                position={[-4.5, 2.4, -2.5]}
                intensity={isMorning ? 1.2 : 0.95}
                color={isMorning ? '#E8D5BE' : '#D8A774'}
              />
              <pointLight
                position={[0.8, 3.2, -3.2]}
                intensity={isMorning ? 0.9 : 1.1}
                color={isMorning ? '#FFFFFF' : '#F5D3A3'}
              />

              <Environment resolution={256} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={isMorning ? 2.8 : 2.2}
                  color="#FFF4E4"
                  scale={[8, 4, 1]}
                  position={[2, 5, 4]}
                  rotation={[-Math.PI / 3, 0.3, 0]}
                />
                <Lightformer
                  form="ring"
                  intensity={isMorning ? 1.7 : 1.4}
                  color={isMorning ? '#F6ECE0' : '#E8B986'}
                  scale={5}
                  position={[-4, 3, -2]}
                  rotation={[0, Math.PI / 3, 0]}
                />
                <Lightformer
                  form="rect"
                  intensity={0.75}
                  color="#5D371B"
                  scale={[10, 10, 1]}
                  position={[0, -4, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                />
              </Environment>

              <Suspense fallback={null}>
                <CoffeeCupModel
                  drinkId={drinkId}
                  finishId={finishId}
                  latteArt={latteArt}
                  showSleeve={showSleeve}
                  showBeans={showBeans}
                  reducedMotion={reduceMotion}
                  isInteracting={isInteracting}
                />
                <ContactShadows
                  position={[0, -1.62, 0]}
                  opacity={isMorning ? 0.32 : 0.44}
                  scale={6.5}
                  blur={2.4}
                  far={3.5}
                  color="#0D0602"
                />
              </Suspense>

              <CameraRig
                preset={transitionPreset}
                controlsRef={controlsRef}
                userMoved={isInteracting}
                onArrived={() => setTransitionPreset(null)}
              />

              <OrbitControls
                ref={controlsRef}
                enablePan={false}
                enableZoom={true}
                minDistance={3.4}
                maxDistance={6.8}
                minPolarAngle={Math.PI * 0.06}
                maxPolarAngle={Math.PI * 0.62}
                onStart={() => {
                  setIsInteracting(true);
                  setTransitionPreset(null);
                }}
                onEnd={() => setIsInteracting(false)}
              />
            </Canvas>
          </CanvasErrorBoundary>
        )}
      </div>

      {/* Clean, focused 3D Dock: 4 drink switches + primary action + collapsible Studio Options */}
      <div className="hero-3d-controls">
        <div className="hero-3d-control-row" role="group" aria-label="Pilih model minuman 3D">
          {CUP_DRINKS.map((drink) => {
            const active = drink.id === drinkId;
            return (
              <button
                key={drink.id}
                type="button"
                className={`cup-tab ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => onSelectDrink(drink.id)}
              >
                {drink.label}
              </button>
            );
          })}
        </div>

        <div className="hero-3d-summary-bar">
          <div className="hero-3d-summary-text">
            <strong>{activeDrink.label}</strong>
            <span>{activeDrink.roastNote}. Geser untuk putar 360°.</span>
          </div>

          <div className="hero-3d-summary-actions">
            <button
              type="button"
              className={`studio-chip ${studioExpanded ? 'is-on' : ''}`}
              aria-expanded={studioExpanded}
              aria-controls="studio-3d-drawer"
              onClick={() => setStudioExpanded((v) => !v)}
            >
              {studioExpanded ? 'Tutup Studio' : 'Atur 3D'}
            </button>
            <button
              type="button"
              className="btn-milk studio-order-btn"
              onClick={() => onOrderCup(drinkId)}
            >
              Pesan {activeDrink.label}
            </button>
          </div>
        </div>

        {studioExpanded && (
          <div id="studio-3d-drawer" className="studio-3d-drawer">
            <div className="studio-row">
              <span className="finish-label">Sudut:</span>
              <div className="inline-group" role="group" aria-label="Preset sudut kamera 3D">
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`studio-chip ${activeCameraPreset === preset.id ? 'is-on' : ''}`}
                    aria-pressed={activeCameraPreset === preset.id}
                    onClick={() => handleSelectCamera(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-row">
              <span className="finish-label">Glaze:</span>
              <div className="finish-swatches" role="group" aria-label="Pilih warna keramik">
                {CUP_FINISHES.map((finish) => {
                  const active = finish.id === finishId;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      className={`finish-swatch ${active ? 'is-active' : ''}`}
                      aria-label={finish.label}
                      aria-pressed={active}
                      title={finish.label}
                      onClick={() => onSelectFinish(finish.id)}
                      disabled={activeDrink.isIced}
                    >
                      <span style={{ backgroundColor: finish.swatch }} />
                    </button>
                  );
                })}
              </div>

              <div className="inline-group">
                <button
                  type="button"
                  className={`studio-chip ${showSleeve ? 'is-on' : ''}`}
                  aria-pressed={showSleeve}
                  onClick={() => setShowSleeve((v) => !v)}
                  disabled={drinkId === 'espresso'}
                >
                  Sleeve
                </button>
                <button
                  type="button"
                  className={`studio-chip ${showBeans ? 'is-on' : ''}`}
                  aria-pressed={showBeans}
                  onClick={() => setShowBeans((v) => !v)}
                >
                  Biji Kopi
                </button>
                <button
                  type="button"
                  className="motion-toggle-btn"
                  aria-label={reduceMotion ? 'Lanjutkan rotasi 3D' : 'Jeda rotasi 3D'}
                  aria-pressed={reduceMotion}
                  onClick={() => setMotionPaused((prev) => !prev)}
                  disabled={prefersReduced}
                >
                  {reduceMotion ? (
                    <PlayIcon width={12} height={12} />
                  ) : (
                    <PauseIcon width={12} height={12} />
                  )}
                  <span>{reduceMotion ? 'Paused' : 'Pause'}</span>
                </button>
              </div>
            </div>

            <div className="studio-row">
              {drinkId === 'cappuccino' && (
                <div className="inline-group" role="group" aria-label="Pilih pola latte art">
                  <span className="finish-label">Latte Art:</span>
                  {LATTE_ART_OPTIONS.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      className={`studio-chip ${latteArt === art.id ? 'is-on' : ''}`}
                      aria-pressed={latteArt === art.id}
                      onClick={() => {
                        setLatteArt(art.id);
                        handleSelectCamera('top');
                      }}
                    >
                      {art.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="inline-group" role="group" aria-label="Pilih pencahayaan studio">
                <span className="finish-label">Cahaya:</span>
                {LIGHTING_MOODS.map((mood) => (
                  <button
                    key={mood.id}
                    type="button"
                    className={`studio-chip ${lightingMood === mood.id ? 'is-on' : ''}`}
                    aria-pressed={lightingMood === mood.id}
                    onClick={() => setLightingMood(mood.id)}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
