import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CUP_FINISHES,
  type CupDrinkId,
  type CupFinishId,
  type LatteArtId,
} from '../data/coffeeData';
import {
  createCeramicSpeckleTexture,
  createCoffeeSurfaceTexture,
  createIcedLatteLayerTexture,
  createKraftSleeveTexture,
  createSteamTexture,
} from './coffeeTextures';

interface CoffeeCupModelProps {
  drinkId: CupDrinkId;
  finishId: CupFinishId;
  latteArt: LatteArtId;
  showSleeve: boolean;
  showBeans: boolean;
  reducedMotion: boolean;
  isInteracting: boolean;
}

const TEMP_EULER = new THREE.Euler();

/**
 * Builds a single sculpted roasted coffee bean geometry with an authentic central crease.
 */
function buildCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.16, 20, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Elongate bean slightly along Z and flatten underside
    z *= 1.38;
    x *= 0.92;
    y *= 0.68;

    if (y < 0) {
      // Flat underside
      y *= 0.45;
    } else {
      // Natural S-curve crease along the top face
      const creaseCenter = Math.sin(z * 11) * 0.015;
      const dist = Math.abs(x - creaseCenter);
      if (dist < 0.042 && Math.abs(z) < 0.17) {
        const depth = Math.cos((dist / 0.042) * (Math.PI / 2)) * 0.044;
        y -= depth;
      }
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a ceramic cup profile via LatheGeometry (inner cavity, rounded lip, foot ring).
 */
function buildCupLatheGeometry(isEspresso: boolean): THREE.LatheGeometry {
  const s = isEspresso ? 0.8 : 1;
  const height = 1.65 * s;
  const bottomR = 0.72 * s;
  const topR = 1.24 * s;
  const wall = 0.088 * s;

  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(bottomR - 0.16 * s, 0),
    // Recessed foot ring
    new THREE.Vector2(bottomR - 0.12 * s, 0.07 * s),
    new THREE.Vector2(bottomR, 0.07 * s),
    new THREE.Vector2(bottomR + 0.08 * s, 0.24 * s),
    // Smooth belly curve
    new THREE.Vector2(bottomR + 0.27 * s, 0.58 * s),
    new THREE.Vector2(bottomR + 0.42 * s, 0.98 * s),
    new THREE.Vector2(topR - 0.04 * s, height - 0.22 * s),
    new THREE.Vector2(topR, height - 0.04 * s),
    // Rounded rim lip
    new THREE.Vector2(topR - wall * 0.35, height + 0.025 * s),
    new THREE.Vector2(topR - wall * 0.85, height + 0.015 * s),
    new THREE.Vector2(topR - wall, height - 0.05 * s),
    // Inner wall curving cleanly down
    new THREE.Vector2(topR - wall - 0.08 * s, height - 0.38 * s),
    new THREE.Vector2(bottomR + 0.21 * s, 0.52 * s),
    new THREE.Vector2(bottomR - 0.06 * s, 0.22 * s),
    new THREE.Vector2(0, 0.18 * s),
  ];

  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a smooth ceramic handle tube joined firmly into the cup wall.
 */
function buildCupHandleGeometry(isEspresso: boolean): THREE.TubeGeometry {
  const s = isEspresso ? 0.8 : 1;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.12 * s, 1.38 * s, 0),
    new THREE.Vector3(1.48 * s, 1.44 * s, 0),
    new THREE.Vector3(1.68 * s, 1.14 * s, 0),
    new THREE.Vector3(1.56 * s, 0.72 * s, 0),
    new THREE.Vector3(1.24 * s, 0.48 * s, 0),
    new THREE.Vector3(0.95 * s, 0.44 * s, 0),
  ]);
  return new THREE.TubeGeometry(curve, 36, 0.095 * s, 18, false);
}

/**
 * Builds a turned ceramic saucer profile with slight lip and inner cup well.
 */
function buildSaucerGeometry(isEspresso: boolean): THREE.LatheGeometry {
  const s = isEspresso ? 0.82 : 1;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0, -0.06),
    new THREE.Vector2(0.84 * s, -0.06),
    new THREE.Vector2(0.94 * s, -0.01),
    new THREE.Vector2(1.48 * s, 0.12),
    new THREE.Vector2(1.72 * s, 0.23),
    new THREE.Vector2(1.73 * s, 0.27),
    new THREE.Vector2(1.68 * s, 0.28),
    new THREE.Vector2(1.36 * s, 0.15),
    new THREE.Vector2(0.88 * s, 0.06),
    new THREE.Vector2(0.76 * s, 0.025),
    new THREE.Vector2(0, 0.02),
  ];
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

const BEAN_PRESETS: Array<{
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  phase: number;
}> = [
  { pos: [-0.95, 1.85, 0.42], rot: [0.6, 0.4, 0.8], scale: 1.05, phase: 0.0 },
  { pos: [0.58, 2.08, -0.35], rot: [1.1, -0.5, 0.3], scale: 0.96, phase: 1.3 },
  { pos: [-0.12, 2.38, 0.28], rot: [-0.5, 1.1, -0.6], scale: 1.12, phase: 2.5 },
  { pos: [1.12, 1.56, 0.56], rot: [0.2, 0.8, 1.3], scale: 0.92, phase: 3.7 },
  { pos: [-1.28, 0.95, -0.45], rot: [0.9, -0.9, 0.4], scale: 0.88, phase: 4.8 },
  { pos: [0.96, -0.52, 0.88], rot: [0.1, 0.5, 0.1], scale: 0.85, phase: 5.5 },
];

const DROPLET_PRESETS: Array<{ pos: [number, number, number]; scale: number; phase: number }> = [
  { pos: [-0.56, 1.62, 0.32], scale: 0.055, phase: 0.4 },
  { pos: [0.42, 1.72, 0.48], scale: 0.045, phase: 1.9 },
  { pos: [-0.28, 1.92, -0.22], scale: 0.038, phase: 3.1 },
  { pos: [0.76, 1.36, 0.28], scale: 0.042, phase: 4.4 },
  { pos: [0.12, 1.66, 0.58], scale: 0.032, phase: 2.2 },
];

const STEAM_PRESETS: Array<{ x: number; z: number; offset: number; scale: number }> = [
  { x: -0.22, z: 0.08, offset: 0.0, scale: 0.72 },
  { x: 0.18, z: -0.1, offset: 0.33, scale: 0.84 },
  { x: 0.0, z: 0.16, offset: 0.66, scale: 0.68 },
];

const ICE_CUBES: Array<{ pos: [number, number, number]; rot: [number, number, number]; size: [number, number, number] }> = [
  { pos: [-0.24, 0.72, 0.12], rot: [0.22, 0.45, 0.18], size: [0.48, 0.44, 0.46] },
  { pos: [0.26, 0.48, -0.16], rot: [-0.3, 0.8, 0.24], size: [0.46, 0.42, 0.44] },
  { pos: [-0.14, 0.18, -0.22], rot: [0.4, -0.25, 0.36], size: [0.42, 0.38, 0.42] },
  { pos: [0.22, 0.92, 0.18], rot: [0.15, -0.5, -0.2], size: [0.44, 0.4, 0.42] },
];

export function CoffeeCupModel({
  drinkId,
  finishId,
  latteArt,
  showSleeve,
  showBeans,
  reducedMotion,
  isInteracting,
}: CoffeeCupModelProps) {
  const heroGroupRef = useRef<THREE.Group>(null);
  const beansRef = useRef<Array<THREE.Mesh | null>>([]);
  const steamRefs = useRef<Array<THREE.Mesh | null>>([]);
  const dropletsRef = useRef<Array<THREE.Mesh | null>>([]);

  const finish = useMemo(
    () => CUP_FINISHES.find((f) => f.id === finishId) ?? CUP_FINISHES[0],
    [finishId]
  );

  const isEspresso = drinkId === 'espresso';
  const isIced = drinkId === 'iced-latte';

  // Procedural geometries with disposal
  const cupGeo = useMemo(() => buildCupLatheGeometry(isEspresso), [isEspresso]);
  const handleGeo = useMemo(() => buildCupHandleGeometry(isEspresso), [isEspresso]);
  const saucerGeo = useMemo(() => buildSaucerGeometry(isEspresso), [isEspresso]);
  const beanGeo = useMemo(() => buildCoffeeBeanGeometry(), []);

  useEffect(() => {
    return () => {
      cupGeo.dispose();
      handleGeo.dispose();
      saucerGeo.dispose();
    };
  }, [cupGeo, handleGeo, saucerGeo]);

  useEffect(() => {
    return () => {
      beanGeo.dispose();
    };
  }, [beanGeo]);

  // Procedural textures with disposal
  const surfaceTexture = useMemo(
    () => createCoffeeSurfaceTexture(drinkId, latteArt),
    [drinkId, latteArt]
  );
  const ceramicTexture = useMemo(
    () => createCeramicSpeckleTexture(finish.color, finish.id !== 'espresso'),
    [finish.color, finish.id]
  );
  const saucerTexture = useMemo(
    () => createCeramicSpeckleTexture(finish.saucerColor, finish.id !== 'espresso'),
    [finish.saucerColor, finish.id]
  );
  const steamTexture = useMemo(() => createSteamTexture(), []);
  const icedLayerTexture = useMemo(() => createIcedLatteLayerTexture(), []);
  const sleeveTexture = useMemo(() => createKraftSleeveTexture(), []);

  useEffect(() => {
    return () => {
      surfaceTexture.dispose();
    };
  }, [surfaceTexture]);

  useEffect(() => {
    return () => {
      ceramicTexture.dispose();
      saucerTexture.dispose();
    };
  }, [ceramicTexture, saucerTexture]);

  useEffect(() => {
    return () => {
      steamTexture.dispose();
      icedLayerTexture.dispose();
      sleeveTexture.dispose();
    };
  }, [steamTexture, icedLayerTexture, sleeveTexture]);

  const cupScale = isEspresso ? 0.8 : 1;
  const liquidY = 1.43 * cupScale;
  const liquidR = 1.07 * cupScale;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const t = state.clock.elapsedTime;

    if (heroGroupRef.current) {
      // Gentle hero tilt echoing the Dribbble composition, relaxing while user drags
      const baseTiltZ = reducedMotion ? 0.16 : 0.22 + Math.sin(t * 0.55) * 0.035;
      const baseTiltX = reducedMotion ? 0.18 : 0.2 + Math.cos(t * 0.42) * 0.03;
      const targetBob = reducedMotion || isInteracting ? 0 : Math.sin(t * 0.9) * 0.065;
      const targetSpinY = reducedMotion || isInteracting ? -0.35 : -0.35 + Math.sin(t * 0.28) * 0.16;

      heroGroupRef.current.rotation.z = THREE.MathUtils.damp(
        heroGroupRef.current.rotation.z,
        isInteracting ? 0.05 : baseTiltZ,
        3.2,
        delta
      );
      heroGroupRef.current.rotation.x = THREE.MathUtils.damp(
        heroGroupRef.current.rotation.x,
        isInteracting ? 0.08 : baseTiltX,
        3.2,
        delta
      );
      if (!isInteracting) {
        heroGroupRef.current.rotation.y = THREE.MathUtils.damp(
          heroGroupRef.current.rotation.y,
          targetSpinY,
          2.2,
          delta
        );
      }
      heroGroupRef.current.position.y = THREE.MathUtils.damp(
        heroGroupRef.current.position.y,
        -0.62 + targetBob,
        3.2,
        delta
      );
    }

    // Subtle floating motion on roasted coffee beans
    BEAN_PRESETS.forEach((b, idx) => {
      const mesh = beansRef.current[idx];
      if (!mesh) return;
      if (reducedMotion) {
        mesh.position.set(b.pos[0], b.pos[1] - 0.55, b.pos[2]);
        TEMP_EULER.set(b.rot[0], b.rot[1], b.rot[2]);
        mesh.rotation.copy(TEMP_EULER);
      } else {
        mesh.position.set(
          b.pos[0] + Math.sin(t * 0.6 + b.phase) * 0.04,
          b.pos[1] - 0.55 + Math.cos(t * 0.75 + b.phase) * 0.075,
          b.pos[2]
        );
        TEMP_EULER.set(
          b.rot[0] + Math.sin(t * 0.4 + b.phase) * 0.18,
          b.rot[1] + t * 0.16,
          b.rot[2]
        );
        mesh.rotation.copy(TEMP_EULER);
      }
    });

    // Subtle amber splash droplets for hot drinks
    dropletsRef.current.forEach((mesh, idx) => {
      const d = DROPLET_PRESETS[idx];
      if (!mesh || !d) return;
      if (reducedMotion) {
        mesh.position.set(d.pos[0], d.pos[1] - 0.55, d.pos[2]);
      } else {
        mesh.position.set(
          d.pos[0],
          d.pos[1] - 0.55 + Math.sin(t * 1.15 + d.phase) * 0.06,
          d.pos[2]
        );
      }
    });

    // Delicate rising steam wisps above hot drinks
    steamRefs.current.forEach((mesh, idx) => {
      const s = STEAM_PRESETS[idx];
      if (!mesh || !s) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (reducedMotion || isIced) {
        mat.opacity = 0;
        return;
      }
      const cycle = ((t * 0.22 + s.offset) % 1 + 1) % 1;
      mesh.position.set(
        s.x + Math.sin(t * 0.9 + s.offset * 6) * 0.14,
        liquidY + 0.28 + cycle * 1.15,
        s.z
      );
      const scaleVal = s.scale * (0.65 + cycle * 1.25);
      mesh.scale.set(scaleVal, scaleVal * 1.35, 1);
      mat.opacity = Math.sin(cycle * Math.PI) * 0.26;
      mesh.lookAt(state.camera.position);
    });
  });

  return (
    <group>
      <group ref={heroGroupRef} position={[0, -0.62, 0]} rotation={[0.2, -0.35, 0.22]}>
        {isIced ? (
          /* Iced Latte tall clear glass tumbler with cascading espresso & ice cubes */
          <group position={[0, 0.1, 0]}>
            {/* Outer glass tumbler */}
            <mesh castShadow receiveShadow position={[0, 1.05, 0]}>
              <cylinderGeometry args={[0.88, 0.72, 2.25, 48, 1, true]} />
              <meshPhysicalMaterial
                color="#FFF8F0"
                transparent
                opacity={0.28}
                roughness={0.08}
                metalness={0.05}
                clearcoat={1}
                clearcoatRoughness={0.05}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            {/* Heavy glass base */}
            <mesh position={[0, -0.02, 0]} receiveShadow>
              <cylinderGeometry args={[0.72, 0.7, 0.16, 48]} />
              <meshPhysicalMaterial
                color="#F2E7D8"
                transparent
                opacity={0.55}
                roughness={0.1}
                metalness={0.05}
              />
            </mesh>
            {/* Glass rim torus */}
            <mesh position={[0, 2.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.88, 0.028, 16, 48]} />
              <meshPhysicalMaterial color="#FFFFFF" transparent opacity={0.55} roughness={0.06} />
            </mesh>
            {/* Layered milk & cascading espresso fill */}
            <mesh position={[0, 0.96, 0]}>
              <cylinderGeometry args={[0.82, 0.67, 1.82, 48]} />
              <meshStandardMaterial
                map={icedLayerTexture}
                roughness={0.25}
                metalness={0.02}
              />
            </mesh>
            {/* Crema foam top */}
            <mesh position={[0, 1.87, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.82, 48]} />
              <meshStandardMaterial color="#C89B6E" roughness={0.35} />
            </mesh>
            {/* Crystal ice cubes */}
            {ICE_CUBES.map((cube, idx) => (
              <mesh key={idx} position={[cube.pos[0], cube.pos[1] + 0.95, cube.pos[2]]} rotation={cube.rot}>
                <boxGeometry args={cube.size} />
                <meshPhysicalMaterial
                  color="#FFF9F2"
                  transparent
                  opacity={0.62}
                  roughness={0.09}
                  metalness={0.05}
                  clearcoat={1}
                />
              </mesh>
            ))}
            {/* Brushed brass straw */}
            <mesh position={[0.24, 1.48, 0.06]} rotation={[0.04, 0, -0.14]}>
              <cylinderGeometry args={[0.042, 0.042, 2.85, 20]} />
              <meshStandardMaterial color="#C89B5B" roughness={0.28} metalness={0.85} />
            </mesh>
            {/* Minimal stone coaster */}
            <mesh position={[0, -0.16, 0]} receiveShadow>
              <cylinderGeometry args={[1.18, 1.22, 0.1, 48]} />
              <meshStandardMaterial color="#3B2415" roughness={0.78} metalness={0.04} />
            </mesh>
            {/* Optional kraft brand cuff */}
            {showSleeve && (
              <mesh position={[0, 0.92, 0]} rotation={[0, -0.45, 0]}>
                <cylinderGeometry args={[0.825, 0.77, 0.72, 48, 1, true]} />
                <meshStandardMaterial
                  map={sleeveTexture}
                  roughness={0.86}
                  metalness={0.02}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        ) : (
          /* Hot ceramic cup + handle + saucer + liquid surface */
          <group>
            <mesh geometry={cupGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={ceramicTexture}
                color={finish.color}
                roughness={finish.roughness}
                metalness={finish.metalness}
                clearcoat={finish.id === 'cream' ? 0.85 : 0.08}
                clearcoatRoughness={finish.id === 'cream' ? 0.18 : 0.5}
              />
            </mesh>

            <mesh geometry={handleGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                map={ceramicTexture}
                color={finish.color}
                roughness={finish.roughness}
                metalness={finish.metalness}
                clearcoat={finish.id === 'cream' ? 0.85 : 0.08}
                clearcoatRoughness={finish.id === 'cream' ? 0.18 : 0.5}
              />
            </mesh>

            {/* Optional embossed kraft wrap sleeve on hot cup */}
            {showSleeve && !isEspresso && (
              <mesh position={[0, 0.85, 0]} rotation={[0, -0.45, 0]}>
                <cylinderGeometry args={[1.185, 1.075, 0.62, 64, 1, true]} />
                <meshStandardMaterial
                  map={sleeveTexture}
                  roughness={0.88}
                  metalness={0.02}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Coffee liquid disc with latte art / crema */}
            <mesh position={[0, liquidY, 0]} rotation={[-Math.PI / 2, 0, 0.3]}>
              <circleGeometry args={[liquidR, 64]} />
              <meshStandardMaterial
                map={surfaceTexture}
                roughness={drinkId === 'americano' ? 0.08 : 0.28}
                metalness={0.04}
              />
            </mesh>

            {/* Subtle ceramic saucer */}
            <mesh geometry={saucerGeo} position={[0, -0.02, 0]} receiveShadow castShadow>
              <meshPhysicalMaterial
                map={saucerTexture}
                color={finish.saucerColor}
                roughness={finish.roughness + 0.04}
                metalness={finish.metalness}
                clearcoat={finish.id === 'cream' ? 0.72 : 0.08}
              />
            </mesh>

            {/* Subtle steam planes */}
            {STEAM_PRESETS.map((_, idx) => (
              <mesh
                key={idx}
                ref={(el) => {
                  steamRefs.current[idx] = el;
                }}
                position={[0, liquidY + 0.5, 0]}
              >
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial
                  map={steamTexture}
                  transparent
                  opacity={0}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* Suspended roasted coffee beans (matching hero visual dynamism) */}
      {showBeans &&
        BEAN_PRESETS.map((bean, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              beansRef.current[idx] = el;
            }}
            geometry={beanGeo}
            position={[bean.pos[0], bean.pos[1] - 0.55, bean.pos[2]]}
            rotation={bean.rot}
            scale={bean.scale}
            castShadow
          >
            <meshStandardMaterial color="#3B1E0D" roughness={0.44} metalness={0.08} />
          </mesh>
        ))}

      {/* Golden espresso splash droplets for hot cups */}
      {showBeans &&
        !isIced &&
        DROPLET_PRESETS.map((drop, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              dropletsRef.current[idx] = el;
            }}
            position={[drop.pos[0], drop.pos[1] - 0.55, drop.pos[2]]}
            scale={drop.scale}
          >
            <sphereGeometry args={[1, 16, 16]} />
            <meshPhysicalMaterial
              color="#9E5E24"
              roughness={0.1}
              metalness={0.15}
              clearcoat={1}
            />
          </mesh>
        ))}
    </group>
  );
}
