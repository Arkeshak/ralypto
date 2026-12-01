"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls, RoundedBox, Edges, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const C = {
  shell: "#eef2fb",
  shellDim: "#d7deeb",
  metal: "#9aa6bd",
  steel: "#6b7590",
  dark: "#1b1530",
  ink: "#0e0a24",
  orange: "#ff7a1a",
  orangeHot: "#ffab5e",
  blue: "#3a78ff",
  cyan: "#45d8ff",
  pcb: "#0f6b4f",
  pcbBlue: "#1d4fd7",
  conveyor: "#3b414f",
  plc: "#a4abbd",
  brass: "#c9a227",
  rubber: "#232838",
  red: "#ff3d5a",
  green: "#2fe08c",
  yellow: "#ffd23d",
};

function useTextTexture(text: string, pill: boolean) {
  const out = useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const font = pill ? '600 44px "Figtree Variable", Arial, sans-serif' : '800 120px "Sora Variable", Arial, sans-serif';
    ctx.font = font;

    const pad = pill ? 30 : 10;
    const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
    const h = pill ? 84 : 160;
    c.width = w;
    c.height = h;

    ctx.font = font;
    if (pill) {
      ctx.fillStyle = "rgba(14,10,36,0.94)";
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(2, 2, w - 4, h - 4, (h - 4) / 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(text, pad, h / 2 + 3);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { tex, aspect: w / h };
  }, [text, pill]);

  useEffect(() => () => out.tex.dispose(), [out]);
  return out;
}

function Label({ children, position }: { children: string; position: [number, number, number] }) {
  const { tex, aspect } = useTextTexture(children, true);
  const h = 0.3;
  return (
    <sprite position={position} scale={[h * aspect, h, 1]} renderOrder={10}>
      <spriteMaterial map={tex} transparent depthTest={false} />
    </sprite>
  );
}

function ScreenText({ text, position, height, rotation = [0, 0, 0] }: { text: string; position: [number, number, number]; height: number; rotation?: [number, number, number] }) {
  const { tex, aspect } = useTextTexture(text, false);
  return (
    <mesh position={position} rotation={new THREE.Euler(...rotation)}>
      <planeGeometry args={[height * aspect, height]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

/* ---------- shared detail helpers ---------- */

function Bolt({ position, rotation = [0, 0, 0], r = 0.055, h = 0.05 }: {
  position: [number, number, number]; rotation?: [number, number, number]; r?: number; h?: number;
}) {
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r, h, 6]} />
        <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, h / 2 + 0.003, 0]}>
        <cylinderGeometry args={[r * 0.45, r * 0.45, 0.01, 10]} />
        <meshStandardMaterial color="#2c3242" metalness={0.6} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Screw({ position, rotation = [0, 0, 0], r = 0.035 }: {
  position: [number, number, number]; rotation?: [number, number, number]; r?: number;
}) {
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r, 0.025, 14]} />
        <meshStandardMaterial color="#b9c2d6" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.013, 0]}>
        <boxGeometry args={[r * 1.5, 0.008, r * 0.32]} />
        <meshStandardMaterial color="#333a4e" metalness={0.5} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Wire({ points, color, radius = 0.024 }: {
  points: [number, number, number][]; color: string; radius?: number;
}) {
  const key = JSON.stringify(points) + radius;
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 28, radius, 8, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.1} />
    </mesh>
  );
}

function StageRig({ floorY = -1.8 }: { floorY?: number }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <directionalLight position={[-6, 3, -4]} intensity={0.55} color="#bcd0ff" />
      <pointLight position={[-3.5, 1.6, 3.5]} intensity={6} color={C.orange} distance={13} />
      <pointLight position={[3.5, 2.2, -3]} intensity={8} color={C.blue} distance={15} />
      <Grid
        position={[0, floorY, 0]}
        args={[12, 12]}
        cellSize={0.55}
        cellThickness={0.6}
        cellColor="#2c4a86"
        sectionSize={2.75}
        sectionThickness={1.1}
        sectionColor="#6f8fd6"
        fadeDistance={15}
        fadeStrength={2.2}
        followCamera={false}
        infiniteGrid
      />
      <ContactShadows position={[0, floorY + 0.02, 0]} opacity={0.5} scale={10} blur={2.6} far={4} color="#0a1230" />
      <Sparkles count={22} scale={[8, 4, 8]} position={[0, 1.6, 0]} size={2} speed={0.25} opacity={0.45} color="#9db8ff" />
    </>
  );
}

/* 1. Mechanical CAD — working slider-crank with linear guides */
function CadMechanism({ animate, labels, exploded = false }: { animate: boolean; labels: boolean; exploded?: boolean }) {
  const crank = useRef<THREE.Group>(null);
  const rod = useRef<THREE.Mesh>(null);
  const bigEnd = useRef<THREE.Group>(null);
  const slider = useRef<THREE.Group>(null);
  const wheel = useRef<THREE.Group>(null);
  const liftCrank = useRef<THREE.Group>(null);
  const liftSlider = useRef<THREE.Group>(null);
  const tmpA = useMemo(() => new THREE.Vector3(), []);
  const tmpB = useMemo(() => new THREE.Vector3(), []);
  const tmpD = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame(({ clock }) => {
    const t = animate && !exploded ? clock.getElapsedTime() * 1.4 : 0.6;
    const R = 0.55;
    const px = -1.1 + Math.cos(t) * R, pz = Math.sin(t) * R, py = 0.72;
    if (crank.current) crank.current.rotation.y = -t;
    if (wheel.current) wheel.current.rotation.y = -t;
    if (slider.current) slider.current.position.set(1.05, 0.32, pz);
    if (bigEnd.current) bigEnd.current.position.set(px, py, pz);
    if (rod.current) {
      tmpA.set(px, py, pz);
      tmpB.set(1.05, 0.62, pz);
      rod.current.position.copy(tmpA).add(tmpB).multiplyScalar(0.5);
      tmpD.copy(tmpB).sub(tmpA);
      const len = tmpD.length();
      rod.current.scale.set(1, len, 1);
      rod.current.quaternion.setFromUnitVectors(up, tmpD.normalize());
    }
    const k = exploded ? 1 : 0;
    if (liftCrank.current) liftCrank.current.position.y = THREE.MathUtils.lerp(liftCrank.current.position.y, k * 1.1, 0.08);
    if (liftSlider.current) liftSlider.current.position.y = THREE.MathUtils.lerp(liftSlider.current.position.y, k * 0.5, 0.08);
  });

  return (
    <group position={[0, -0.5, 0]}>
      {/* base plate with T-slots, bolts, leveling feet */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.2, 2.2]} />
        <meshStandardMaterial color={C.metal} metalness={0.7} roughness={0.35} />
      </mesh>
      {[-0.7, 0, 0.7].map((z) => (
        <mesh key={z} position={[0, 0.105, z]}>
          <boxGeometry args={[4.2, 0.015, 0.09]} />
          <meshStandardMaterial color="#3a4155" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      {[[-2, -0.9], [2, -0.9], [-2, 0.9], [2, 0.9], [0, -0.9], [0, 0.9]].map(([x, z], i) => (
        <Bolt key={i} position={[x, 0.13, z]} r={0.06} />
      ))}
      {[[-2, -0.9], [2, -0.9], [-2, 0.9], [2, 0.9]].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, -0.18, z]}>
            <cylinderGeometry args={[0.09, 0.11, 0.08, 16]} />
            <meshStandardMaterial color={C.rubber} roughness={0.7} />
          </mesh>
          <mesh position={[x, -0.1, z]}>
            <cylinderGeometry args={[0.04, 0.04, 0.1, 10]} />
            <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* bearing pedestals */}
      <group ref={liftCrank}>
        {[[-1.1, -0.55], [-1.1, 0.55]].map(([x, z], i) => (
          <group key={i}>
            <mesh position={[x, 0.3, z]} castShadow>
              <boxGeometry args={[0.4, 0.4, 0.3]} />
              <meshStandardMaterial color={C.dark} metalness={0.45} roughness={0.5} />
            </mesh>
            <mesh position={[x, 0.52, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.34, 24]} />
              <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
            </mesh>
            <Bolt position={[x - 0.13, 0.13, z]} r={0.04} h={0.04} />
            <Bolt position={[x + 0.13, 0.13, z]} r={0.04} h={0.04} />
          </group>
        ))}
        {/* crankshaft + counterweighted disc + handle pin */}
        <mesh position={[-1.1, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 1.2, 16]} />
          <meshStandardMaterial color={C.steel} metalness={0.9} roughness={0.25} />
        </mesh>
        <group ref={crank} position={[-1.1, 0.52, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.12, 40]} />
            <meshStandardMaterial color={C.orange} roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0.28, 0, 0]}>
            <boxGeometry args={[0.3, 0.1, 0.34]} />
            <meshStandardMaterial color={C.dark} metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[-0.55, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.34, 16]} />
            <meshStandardMaterial color={C.metal} metalness={0.9} roughness={0.25} />
          </mesh>
          {[0.2, -0.2].map((z, i) => (
            <Bolt key={i} position={[0.1, 0.07, z]} r={0.04} h={0.04} />
          ))}
        </group>
        {/* handwheel */}
        <group ref={wheel} position={[-1.1, 0.52, -0.85]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.3, 0.045, 12, 40]} />
            <meshStandardMaterial color={C.shell} metalness={0.4} roughness={0.35} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation={[0, 0, (i / 3) * Math.PI]}>
              <boxGeometry args={[0.56, 0.05, 0.05]} />
              <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0.22, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.16, 12]} />
            <meshStandardMaterial color={C.rubber} roughness={0.7} />
          </mesh>
        </group>
        {/* dimension callouts */}
        {labels && (
          <>
            <ScreenText text="Ø84" position={[-1.1, 1.15, 0]} height={0.11} />
            <mesh position={[-1.1, 1.02, 0]}>
              <boxGeometry args={[0.012, 0.14, 0.012]} />
              <meshBasicMaterial color={C.orange} />
            </mesh>
          </>
        )}
      </group>

      {/* connecting rod (posed every frame) + big-end ring */}
      <mesh ref={rod} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 1, 16]} />
        <meshStandardMaterial color={C.shell} metalness={0.5} roughness={0.3} />
      </mesh>
      <group ref={bigEnd}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.11, 0.045, 10, 24]} />
          <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      {/* linear rails + carriages + slider block */}
      <group ref={liftSlider}>
        {[[-0.28], [0.28]].map(([dz], i) => (
          <group key={i}>
            <mesh position={[1.05, 0.16, dz]} castShadow>
              <boxGeometry args={[0.24, 0.12, 2]} />
              <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[1.05, 0.225, dz]}>
              <boxGeometry args={[0.12, 0.02, 1.9]} />
              <meshStandardMaterial color={C.metal} metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        ))}
        <group ref={slider} position={[1.05, 0.32, 0]}>
          {[[-0.28], [0.28]].map(([dz], i) => (
            <mesh key={i} position={[0, 0.02, dz]} castShadow>
              <boxGeometry args={[0.34, 0.14, 0.3]} />
              <meshStandardMaterial color={C.dark} metalness={0.5} roughness={0.45} />
            </mesh>
          ))}
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.8, 0.22, 0.7]} />
            <meshStandardMaterial color={C.blue} roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.6, 0.04, 0.5]} />
            <meshStandardMaterial color={C.shell} metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <sphereGeometry args={[0.07, 14, 14]} />
            <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
          </mesh>
          {[[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]].map(([dx, dz], j) => (
            <Screw key={j} position={[dx, 0.3, dz]} r={0.028} />
          ))}
        </group>
      </group>

      {labels && (
        <>
          <Label position={[-1.7, 1.35, 0]}>Crank + handwheel</Label>
          <Label position={[1.5, 1.1, 0]}>Slider on linear rails</Label>
          <Label position={[0, -0.35, 1.3]}>Base plate · T-slots</Label>
        </>
      )}
    </group>
  );
}

/* 2. Embedded & IoT — dressed sensor node streaming to a dashboard */
function IoTDevice({ animate, labels }: { animate: boolean; labels: boolean }) {
  const packets = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const relayLed = useRef<THREE.MeshStandardMaterial>(null);
  const pathCurve = useMemo(
    () => new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.6, 0.5, 0.2),
      new THREE.Vector3(0.3, 1.1, 0.3),
      new THREE.Vector3(1.15, 0.9, 0.2),
    ]),
    []
  );
  const pathGeo = useMemo(() => new THREE.TubeGeometry(pathCurve, 32, 0.015, 6, false), [pathCurve]);
  useEffect(() => () => pathGeo.dispose(), [pathGeo]);

  useFrame(({ clock }) => {
    const t = animate ? clock.getElapsedTime() : 0;
    if (packets.current) {
      packets.current.children.forEach((p, i) => {
        const u = ((t * 0.35 + i / 3) % 1);
        pathCurve.getPointAt(u, p.position);
        (p as THREE.Mesh).scale.setScalar(0.7 + Math.sin(u * Math.PI) * 0.5);
      });
    }
    if (led.current) led.current.emissiveIntensity = Math.sin(t * 8) > 0 ? 2.2 : 0.25;
    if (relayLed.current) relayLed.current.emissiveIntensity = Math.sin(t * 2.5) > 0 ? 1.8 : 0.3;
  });

  return (
    <group position={[0, -0.4, 0]}>
      {/* mounting plate + standoffs */}
      <mesh position={[-1, -0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.08, 1.9]} />
        <meshStandardMaterial color={C.rubber} metalness={0.4} roughness={0.6} />
      </mesh>
      {[[-2.1, -0.8], [0.1, -0.8], [-2.1, 0.8], [0.1, 0.8]].map(([x, z], i) => (
        <Bolt key={i} position={[x, 0, z]} r={0.045} h={0.04} />
      ))}

      {/* main PCB with traces + pads */}
      <mesh position={[-1, 0.02, 0]} castShadow>
        <boxGeometry args={[2, 0.05, 1.4]} />
        <meshStandardMaterial color={C.pcb} roughness={0.55} />
      </mesh>
      {[[-1.6, -0.4, 0.7, 0.03], [-0.9, 0.3, 0.5, 0.03], [-1.2, 0, 0.03, 0.8]].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.05, z]}>
          <boxGeometry args={[w, 0.008, d]} />
          <meshStandardMaterial color="#d8b13a" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      {[[-0.6, -0.5], [-1.7, 0.4], [-0.7, 0.55]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.05, z]}>
          <cylinderGeometry args={[0.05, 0.05, 0.015, 12]} />
          <meshStandardMaterial color="#e8c84a" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* ESP32 devkit */}
      <mesh position={[-1.45, 0.09, -0.25]} castShadow>
        <boxGeometry args={[0.7, 0.05, 0.95]} />
        <meshStandardMaterial color={C.pcbBlue} roughness={0.5} />
      </mesh>
      <mesh position={[-1.45, 0.17, -0.35]} castShadow>
        <boxGeometry args={[0.45, 0.1, 0.45]} />
        <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[-1.45, 0.14, 0.16]} castShadow>
        <boxGeometry args={[0.2, 0.07, 0.1]} />
        <meshStandardMaterial color="#8f99b3" metalness={0.9} roughness={0.25} />
      </mesh>
      {[0.05, 0.18].map((dz, i) => (
        <mesh key={i} position={[-1.2, 0.12, -0.25 + dz]}>
          <boxGeometry args={[0.08, 0.04, 0.08]} />
          <meshStandardMaterial color={i ? C.red : C.ink} roughness={0.5} />
        </mesh>
      ))}
      {[-0.5, -0.4, -0.3, -0.2, -0.1, 0].map((dz, i) =>
        [-1.76, -1.14].map((x) => (
          <mesh key={`${i}-${x}`} position={[x, 0.1, -0.25 + dz]}>
            <boxGeometry args={[0.04, 0.06, 0.04]} />
            <meshStandardMaterial color={C.ink} roughness={0.6} />
          </mesh>
        ))
      )}
      <mesh position={[-1.45, 0.2, -0.05]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial ref={led} color={C.orange} emissive={C.orange} emissiveIntensity={2} />
      </mesh>

      {/* DHT sensor with grill */}
      <mesh position={[-0.35, 0.12, 0.35]} castShadow>
        <boxGeometry args={[0.4, 0.2, 0.3]} />
        <meshStandardMaterial color={C.shell} roughness={0.5} />
      </mesh>
      {[-0.09, -0.03, 0.03, 0.09].map((dx, i) => (
        <mesh key={i} position={[-0.35 + dx, 0.16, 0.51]}>
          <boxGeometry args={[0.03, 0.1, 0.01]} />
          <meshStandardMaterial color={C.rubber} roughness={0.7} />
        </mesh>
      ))}
      {/* relay module */}
      <mesh position={[-0.35, 0.08, -0.4]} castShadow>
        <boxGeometry args={[0.45, 0.05, 0.4]} />
        <meshStandardMaterial color={C.pcbBlue} roughness={0.5} />
      </mesh>
      <mesh position={[-0.35, 0.2, -0.4]} castShadow>
        <boxGeometry args={[0.3, 0.2, 0.28]} />
        <meshStandardMaterial color={C.blue} roughness={0.4} />
      </mesh>
      <mesh position={[-0.35, 0.12, -0.18]}>
        <boxGeometry args={[0.3, 0.08, 0.05]} />
        <meshStandardMaterial color="#2fb36b" roughness={0.5} />
      </mesh>
      <mesh position={[-0.22, 0.32, -0.4]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial ref={relayLed} color={C.green} emissive={C.green} emissiveIntensity={1.6} />
      </mesh>
      {/* OLED + battery */}
      <mesh position={[-0.95, 0.1, 0.45]} castShadow>
        <boxGeometry args={[0.5, 0.08, 0.3]} />
        <meshStandardMaterial color={C.ink} roughness={0.5} />
      </mesh>
      <ScreenText text="24.5C 61%" position={[-0.95, 0.15, 0.45]} height={0.09} rotation={[-Math.PI / 2, 0, 0]} />
      {[-0.5, -0.28].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.12, -0.05]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.32, 18]} />
            <meshStandardMaterial color="#1f9d55" roughness={0.4} />
          </mesh>
          <mesh position={[x + 0.17, 0.12, -0.05]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.03, 12]} />
            <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* jumper wires */}
      <Wire points={[[-1.1, 0.1, 0.1], [-0.7, 0.25, 0.25], [-0.4, 0.15, 0.35]]} color={C.orange} radius={0.018} />
      <Wire points={[[-1.15, 0.1, -0.1], [-0.75, 0.22, -0.3], [-0.4, 0.15, -0.4]]} color={C.blue} radius={0.018} />
      <Wire points={[[-0.6, 0.08, 0.5], [-0.3, 0.2, 0.55], [-0.1, 0.1, 0.4]]} color={C.green} radius={0.018} />

      {/* dashboard monitor with stand */}
      <group position={[1.35, 0.35, 0]} rotation={[-0.08, -0.45, 0]}>
        <mesh position={[0, -0.75, -0.1]}>
          <boxGeometry args={[0.7, 0.06, 0.45]} />
          <meshStandardMaterial color={C.rubber} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.45, -0.15]} castShadow>
          <boxGeometry args={[0.12, 0.6, 0.12]} />
          <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.7, 1.25, 0.1]} />
          <meshStandardMaterial color={C.dark} metalness={0.3} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.051]}>
          <planeGeometry args={[1.55, 1.1]} />
          <meshStandardMaterial color="#0a1226" roughness={0.2} />
        </mesh>
        <ScreenText text="24.5 C" position={[-0.3, 0.28, 0.06]} height={0.22} />
        <ScreenText text="HUM 61% · MQTT" position={[-0.18, -0.05, 0.06]} height={0.1} />
        <mesh position={[0.45, 0.25, 0.06]}>
          <boxGeometry args={[0.42, 0.4, 0.01]} />
          <meshStandardMaterial color={C.green} emissive={C.green} emissiveIntensity={0.9} />
        </mesh>
        <ScreenText text="ONLINE" position={[0.45, -0.12, 0.06]} height={0.1} />
        {[-0.3, -0.1, 0.1].map((x, i) => (
          <mesh key={i} position={[x - 0.3, -0.38, 0.06]}>
            <boxGeometry args={[0.14, 0.14, 0.01]} />
            <meshStandardMaterial color={i === 1 ? C.orange : "#2a3350"} emissive={i === 1 ? C.orange : "#000"} emissiveIntensity={0.8} />
          </mesh>
        ))}
      </group>

      {/* data path + traveling packets */}
      <mesh geometry={pathGeo}>
        <meshBasicMaterial color={C.blue} transparent opacity={0.35} />
      </mesh>
      <group ref={packets}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshBasicMaterial color={i === 1 ? C.orange : C.cyan} />
          </mesh>
        ))}
      </group>

      {labels && (
        <>
          <Label position={[-1.6, 0.65, -0.3]}>ESP32 node</Label>
          <Label position={[1.35, 1.35, 0]}>Web dashboard</Label>
          <Label position={[-0.3, 0.6, 0.5]}>Sensors + relay</Label>
        </>
      )}
    </group>
  );
}

/* small TF coordinate frame triad */
function TfFrame({ position, s = 0.22 }: { position: [number, number, number]; s?: number }) {
  return (
    <group position={position}>
      {[ [C.red, [s / 2, 0, 0], [0, 0, -Math.PI / 2]], [C.green, [0, s / 2, 0], [0, 0, 0]], [C.blue, [0, 0, s / 2], [Math.PI / 2, 0, 0]] ].map(
        ([col, pos, rot], i) => (
          <mesh key={i} position={pos as [number, number, number]} rotation={new THREE.Euler(...(rot as [number, number, number]))}>
            <cylinderGeometry args={[0.018, 0.018, s, 8]} />
            <meshBasicMaterial color={col as string} />
          </mesh>
        )
      )}
    </group>
  );
}

/* 3. Robotics — dressed arm in a simulated cell with LiDAR + TF frames */
function RoboticsSim({ animate, labels }: { animate: boolean; labels: boolean }) {
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const lidar = useRef<THREE.Mesh>(null);
  const scan = useRef<THREE.Mesh>(null);
  const grip = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = animate ? clock.getElapsedTime() : 0;
    if (shoulder.current) shoulder.current.rotation.z = Math.sin(t) * 0.5 - 0.2;
    if (elbow.current) elbow.current.rotation.z = Math.sin(t + 1) * 0.6 + 0.8;
    if (lidar.current) lidar.current.rotation.y = t * 6;
    if (scan.current) {
      const u = (t * 0.5) % 1;
      scan.current.scale.setScalar(0.4 + u * 2.2);
      ((scan.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - u));
    }
    if (grip.current) {
      const o = 0.07 + (Math.sin(t * 1.8) + 1) * 0.03;
      grip.current.children.forEach((f, i) => { f.position.x = (i ? 1 : -1) * o; });
    }
  });

  return (
    <group position={[0, -1, 0]}>
      {/* sim floor plate + origin axes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[4.6, 4.6]} />
        <meshStandardMaterial color="#10142a" roughness={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <planeGeometry args={[4.4, 4.4, 8, 8]} />
        <meshBasicMaterial color={C.orange} wireframe transparent opacity={0.22} />
      </mesh>
      <TfFrame position={[-1.9, 0.02, 1.9]} s={0.5} />
      {/* planned path ribbon */}
      <mesh position={[0.9, 0.02, 0.9]} rotation={[-Math.PI / 2, 0, 0.5]}>
        <planeGeometry args={[0.12, 1.8]} />
        <meshBasicMaterial color={C.cyan} transparent opacity={0.55} />
      </mesh>
      {/* crates + target */}
      <mesh position={[1.6, 0.25, -1.3]} castShadow>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#8a6f4d" roughness={0.7} />
      </mesh>
      <mesh position={[1.6, 0.51, -1.3]}>
        <boxGeometry args={[0.52, 0.03, 0.52]} />
        <meshStandardMaterial color={C.rubber} roughness={0.7} />
      </mesh>
      <mesh position={[1.55, 0.02, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.28, 32]} />
        <meshBasicMaterial color={C.green} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[1.55, 0.3, 0.9]}>
        <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
        <meshBasicMaterial color={C.green} />
      </mesh>

      {/* pedestal with bolts + cable */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.8, 1, 0.4, 32]} />
        <meshStandardMaterial color={C.dark} metalness={0.4} roughness={0.5} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return <Bolt key={i} position={[Math.cos(a) * 0.88, 0.42, Math.sin(a) * 0.88]} r={0.05} h={0.04} />;
      })}
      <Wire points={[[0.7, 0.15, 0.4], [1.2, 0.05, 0.9], [1.8, 0.05, 0.9]]} color="#0c0e16" radius={0.03} />

      <group position={[0, 0.6, 0]} ref={shoulder}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 0.6, 32]} />
          <meshStandardMaterial color={C.orange} roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.31]}>
          <cylinderGeometry args={[0.12, 0.12, 0.03, 20]} />
          <meshStandardMaterial color={C.dark} metalness={0.6} roughness={0.4} />
        </mesh>
        <RoundedBox args={[0.4, 1.6, 0.4]} radius={0.1} position={[0, 0.8, 0]} castShadow>
          <meshStandardMaterial color={C.shell} roughness={0.3} metalness={0.15} />
        </RoundedBox>
        {[0.4, 1.2].map((y, i) => (
          <Screw key={i} position={[0.21, y, 0.1]} rotation={[0, 0, -Math.PI / 2]} r={0.028} />
        ))}
        <Wire points={[[-0.22, 0.1, -0.18], [-0.25, 0.8, -0.2], [-0.2, 1.4, -0.16]]} color="#141828" radius={0.026} />
        <TfFrame position={[0.35, 0.2, 0.2]} s={0.24} />
        <group position={[0, 1.6, 0]} ref={elbow}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.5, 32]} />
            <meshStandardMaterial color={C.orange} roughness={0.35} metalness={0.3} />
          </mesh>
          <RoundedBox args={[0.3, 1.2, 0.3]} radius={0.08} position={[0, 0.6, 0]} castShadow>
            <meshStandardMaterial color={C.shell} roughness={0.3} metalness={0.15} />
          </RoundedBox>
          {/* wrist + lidar puck + gripper */}
          <mesh position={[0, 1.2, 0]} castShadow>
            <sphereGeometry args={[0.18, 20, 20]} />
            <meshStandardMaterial color={C.dark} metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh ref={lidar} position={[0, 1.42, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 24]} />
            <meshStandardMaterial color={C.ink} roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh position={[0.1, 1.42, 0]}>
            <boxGeometry args={[0.06, 0.04, 0.08]} />
            <meshStandardMaterial color={C.red} emissive={C.red} emissiveIntensity={2} />
          </mesh>
          <group ref={grip} position={[0, 1.28, 0.22]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.08, 0, 0]} castShadow>
                <boxGeometry args={[0.05, 0.22, 0.1]} />
                <meshStandardMaterial color={C.metal} metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
          </group>
          <TfFrame position={[0.3, 1.35, 0.15]} s={0.24} />
          {labels && <Label position={[0.55, 1.7, 0]}>End-effector TF</Label>}
        </group>
      </group>
      {/* lidar scan ring */}
      <mesh ref={scan} position={[0, 0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.5, 48]} />
        <meshBasicMaterial color={C.cyan} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
      {labels && (
        <>
          <Label position={[1.7, 0.25, 1.9]}>World frame</Label>
          <Label position={[1.3, 1.5, 0]}>Shoulder joint</Label>
          <Label position={[-1.3, 2.2, 0]}>LiDAR scan</Label>
        </>
      )}
    </group>
  );
}

/* 4. Vision — inspection conveyor with camera gantry + HMI */
function VisionSystem({ animate, labels }: { animate: boolean; labels: boolean }) {
  const boxes = useRef<THREE.Group>(null);
  const rollers = useRef<THREE.Group>(null);
  const scanLine = useRef<THREE.Mesh>(null);
  const pusher = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = animate ? clock.getElapsedTime() : 0;
    if (boxes.current) {
      boxes.current.children.forEach((b, i) => {
        b.position.x = (((t * 0.7 + i * 1.6) % 3.4) - 1.7);
      });
    }
    if (rollers.current) rollers.current.children.forEach((r) => { r.rotation.x = t * 4; });
    if (scanLine.current) scanLine.current.position.x = Math.sin(t * 3) * 0.5;
    if (pusher.current) {
      const u = (t % 4);
      pusher.current.position.z = u > 2.6 && u < 3.2 ? 0.35 : 0;
    }
    if (beacon.current) beacon.current.emissiveIntensity = 1.2 + Math.sin(t * 5) * 0.8;
  });

  return (
    <group position={[0, -0.6, 0]}>
      {/* conveyor frame: legs, rails, rollers, belt */}
      {[[-1.8, -0.45], [1.8, -0.45], [-1.8, 0.45], [1.8, 0.45]].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 0.25, z]} castShadow>
            <boxGeometry args={[0.12, 0.5, 0.12]} />
            <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[x, 0.02, z]}>
            <cylinderGeometry args={[0.1, 0.12, 0.05, 14]} />
            <meshStandardMaterial color={C.rubber} roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[4, 0.1, 1]} />
        <meshStandardMaterial color={C.conveyor} metalness={0.4} roughness={0.55} />
      </mesh>
      {[-0.52, 0.52].map((z, i) => (
        <mesh key={i} position={[0, 0.62, z]} castShadow>
          <boxGeometry args={[4, 0.14, 0.05]} />
          <meshStandardMaterial color={C.orange} roughness={0.4} metalness={0.3} />
        </mesh>
      ))}
      <group ref={rollers}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[-1.75 + i * 0.5, 0.56, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.95, 14]} />
            <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>
      {/* drive motor */}
      <mesh position={[1.5, 0.3, 0.62]} castShadow>
        <boxGeometry args={[0.35, 0.3, 0.25]} />
        <meshStandardMaterial color={C.blue} roughness={0.4} />
      </mesh>
      <mesh position={[1.5, 0.3, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.15, 14]} />
        <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
      </mesh>
      {/* photoelectric sensor + reflector */}
      <mesh position={[-0.6, 0.75, 0.56]}>
        <boxGeometry args={[0.12, 0.12, 0.1]} />
        <meshStandardMaterial color={C.red} emissive={C.red} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[-0.6, 0.75, -0.56]}>
        <boxGeometry args={[0.12, 0.12, 0.05]} />
        <meshStandardMaterial color={C.metal} metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.6, 0.75, 0]}>
        <boxGeometry args={[0.012, 0.012, 1.05]} />
        <meshBasicMaterial color={C.red} transparent opacity={0.6} />
      </mesh>

      {/* moving products with detection brackets */}
      <group ref={boxes}>
        {[0, 1].map((i) => (
          <group key={i}>
            <mesh position={[0, 0.82, 0]} castShadow>
              <boxGeometry args={[0.4, 0.4, 0.4]} />
              <meshStandardMaterial color={i ? "#7fb3d5" : "#c2b093"} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.82, 0]}>
              <boxGeometry args={[0.42, 0.1, 0.42]} />
              <meshStandardMaterial color={C.rubber} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.82, 0.21]}>
              <planeGeometry args={[0.52, 0.52]} />
              <meshBasicMaterial color={C.green} wireframe transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
      </group>

      {/* camera gantry */}
      {[-0.65, 0.65].map((z, i) => (
        <mesh key={i} position={[0, 1.25, z]} castShadow>
          <boxGeometry args={[0.14, 1.5, 0.14]} />
          <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2, 0]} castShadow>
        <boxGeometry args={[0.2, 0.16, 1.5]} />
        <meshStandardMaterial color={C.dark} metalness={0.5} roughness={0.45} />
      </mesh>
      <group position={[0, 1.75, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.32, 0.3, 0.55]} />
          <meshStandardMaterial color={C.metal} metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.09, 0.18, 20]} />
          <meshStandardMaterial color={C.ink} metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.075, 20]} />
          <meshStandardMaterial color={C.blue} emissive={C.blue} emissiveIntensity={1.4} roughness={0.15} />
        </mesh>
        <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.028, 10, 28]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={scanLine} position={[0, -0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.03, 1]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <Wire points={[[0.16, 1.85, 0.2], [0.3, 2.05, 0.5], [0.7, 1.6, 0.62]]} color="#0c0e16" radius={0.022} />

      {/* reject pusher + bin */}
      <group ref={pusher} position={[0.9, 0.72, -0.62]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.35, 14]} />
          <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.28]}>
          <boxGeometry args={[0.3, 0.3, 0.04]} />
          <meshStandardMaterial color={C.orange} roughness={0.4} />
        </mesh>
      </group>
      <mesh position={[0.9, 0.35, 0.95]} castShadow>
        <boxGeometry args={[0.6, 0.5, 0.6]} />
        <meshStandardMaterial color={C.red} roughness={0.55} />
      </mesh>

      {/* HMI panel with e-stop + beacon */}
      <group position={[-1.55, 0.7, -0.85]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, -0.7, 0]} castShadow>
          <boxGeometry args={[0.14, 0.9, 0.14]} />
          <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1, 1, 0.14]} />
          <meshStandardMaterial color={C.shell} roughness={0.35} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.12, 0.071]}>
          <planeGeometry args={[0.88, 0.6]} />
          <meshStandardMaterial color="#0a1226" roughness={0.2} />
        </mesh>
        <ScreenText text="Count 128" position={[0, 0.22, 0.08]} height={0.13} />
        <ScreenText text="OK 97% RJ 3%" position={[0, -0.02, 0.08]} height={0.09} />
        <mesh position={[-0.25, -0.3, 0.075]}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 16]} />
          <meshStandardMaterial color={C.green} emissive={C.green} emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, -0.3, 0.075]}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 16]} />
          <meshStandardMaterial color={C.red} emissive={C.red} emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.3, -0.3, 0.07]}>
          <cylinderGeometry args={[0.09, 0.09, 0.03, 16]} />
          <meshStandardMaterial color={C.yellow} roughness={0.4} />
        </mesh>
        <mesh position={[0.3, -0.3, 0.1]}>
          <cylinderGeometry args={[0.055, 0.07, 0.07, 16]} />
          <meshStandardMaterial color={C.red} roughness={0.4} />
        </mesh>
        <mesh position={[0.35, 0.62, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.2, 10]} />
          <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.35, 0.78, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.14, 16]} />
          <meshStandardMaterial ref={beacon} color={C.green} emissive={C.green} emissiveIntensity={1.4} transparent opacity={0.95} />
        </mesh>
      </group>

      {labels && (
        <>
          <Label position={[-0.9, 2.25, 0]}>AI camera + ring light</Label>
          <Label position={[1.7, 1.1, 0.4]}>YOLO detection</Label>
          <Label position={[-1.9, 1.5, -0.9]}>HMI + e-stop</Label>
        </>
      )}
    </group>
  );
}

/* 5. Automation — dressed control panel with PLC, drives + wiring */
function AutomationCabinet({ animate, labels }: { animate: boolean; labels: boolean }) {
  const plcLeds = useRef<THREE.Group>(null);
  const tower = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = animate ? clock.getElapsedTime() : 0;
    if (plcLeds.current) {
      plcLeds.current.children.forEach((c, i) => {
        (c as THREE.Mesh).material = (c as THREE.Mesh).material as THREE.MeshStandardMaterial;
        (((c as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = Math.sin(t * 3 + i * 1.3) > -0.2 ? 1.8 : 0.2);
      });
    }
    if (tower.current && animate) {
      tower.current.children.forEach((m, i) => {
        const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = Math.floor(t * 1.5) % 3 === i ? 2.2 : 0.25;
      });
    }
  });

  return (
    <group position={[0, -0.2, 0]}>
      {/* backplate + door frame + warning plate */}
      <mesh position={[0, 0.2, -0.55]} castShadow receiveShadow>
        <boxGeometry args={[3.6, 2.9, 0.1]} />
        <meshStandardMaterial color={C.shell} roughness={0.5} metalness={0.1} />
      </mesh>
      {[[-1.85, 0.2, 0.08, 3], [1.85, 0.2, 0.08, 3], [0, 1.68, 3.78, 0.08], [0, -1.28, 3.78, 0.08]].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, -0.5]}>
          <boxGeometry args={[w, h, 0.12]} />
          <meshStandardMaterial color={C.rubber} metalness={0.4} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[1.35, 1.35, -0.48]}>
        <boxGeometry args={[0.5, 0.32, 0.02]} />
        <meshStandardMaterial color={C.yellow} roughness={0.5} />
      </mesh>
      <ScreenText text="400V" position={[1.35, 1.35, -0.46]} height={0.14} />

      {/* DIN rails */}
      {[0.85, -0.15].map((y, i) => (
        <mesh key={i} position={[-0.2, y, -0.45]} castShadow>
          <boxGeometry args={[2.9, 0.08, 0.18]} />
          <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      {/* PLC: CPU + IO modules with LED rows */}
      <group position={[-0.9, 1.05, -0.35]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.55, 0.3]} />
          <meshStandardMaterial color={C.plc} roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.1, 0.16]}>
          <boxGeometry args={[0.4, 0.12, 0.02]} />
          <meshStandardMaterial color={C.ink} roughness={0.5} />
        </mesh>
        <ScreenText text="RUN" position={[0, 0.1, 0.175]} height={0.07} />
        <mesh position={[0, -0.18, 0.16]}>
          <boxGeometry args={[0.3, 0.1, 0.03]} />
          <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
        </mesh>
      </group>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[-0.42 + i * 0.24, 1.05, -0.35]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 0.55, 0.3]} />
            <meshStandardMaterial color={i === 1 ? C.blue : C.shellDim} roughness={0.4} />
          </mesh>
          {[0.15, 0.05, -0.05, -0.15].map((dy, j) => (
            <mesh key={j} position={[0, dy, 0.16]}>
              <boxGeometry args={[0.05, 0.05, 0.02]} />
              <meshStandardMaterial color={j % 2 ? C.green : C.orange} emissive={j % 2 ? C.green : C.orange} emissiveIntensity={1.4} />
            </mesh>
          ))}
        </group>
      ))}
      <group ref={plcLeds} position={[-0.9, 1.25, -0.18]}>
        {[0, 0.1, 0.2].map((x, i) => (
          <mesh key={i} position={[x - 0.1, 0, 0]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={1.6} />
          </mesh>
        ))}
      </group>

      {/* MCBs with toggles */}
      {[0.45, 0.68, 0.91, 1.14].map((x, i) => (
        <group key={i} position={[x, 1.02, -0.35]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.5, 0.28]} />
            <meshStandardMaterial color="#f4f6fc" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.05, 0.15]} rotation={[i === 2 ? -0.3 : 0.3, 0, 0]}>
            <boxGeometry args={[0.06, 0.12, 0.05]} />
            <meshStandardMaterial color={C.ink} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* contactors + relays */}
      {[0.1, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 0.05, -0.35]} castShadow>
          <boxGeometry args={[0.34, 0.4, 0.3]} />
          <meshStandardMaterial color={C.dark} metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
      {[0.95, 1.2, 1.45].map((x, i) => (
        <group key={i} position={[x, 0.05, -0.35]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.4, 0.28]} />
            <meshStandardMaterial color={C.blue} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[0.08, 0.04, 0.08]} />
            <meshStandardMaterial color={C.orange} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* 24V PSU with fan grill */}
      <mesh position={[-1.15, 0.05, -0.35]} castShadow>
        <boxGeometry args={[0.7, 0.42, 0.32]} />
        <meshStandardMaterial color={C.steel} metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[-1.15, 0.05, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.015, 8, 24]} />
        <meshStandardMaterial color={C.ink} roughness={0.6} />
      </mesh>
      <mesh position={[-1.15, 0.05, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.05, 0.012, 8, 20]} />
        <meshStandardMaterial color={C.ink} roughness={0.6} />
      </mesh>

      {/* wire ducts + colored wiring */}
      <mesh position={[-0.2, 0.45, -0.42]} castShadow>
        <boxGeometry args={[3, 0.14, 0.2]} />
        <meshStandardMaterial color={C.dark} roughness={0.6} />
      </mesh>
      <mesh position={[-1.55, 0.35, -0.42]} castShadow>
        <boxGeometry args={[0.14, 1.9, 0.2]} />
        <meshStandardMaterial color={C.dark} roughness={0.6} />
      </mesh>
      <Wire points={[[-0.9, 0.85, -0.3], [-0.9, 0.55, -0.2], [-0.5, 0.45, -0.25]]} color={C.red} radius={0.02} />
      <Wire points={[[-0.3, 0.85, -0.3], [-0.3, 0.55, -0.18], [0.2, 0.45, -0.25]]} color={C.blue} radius={0.02} />
      <Wire points={[[0.5, 0.82, -0.3], [0.5, 0.55, -0.18], [0.9, 0.45, -0.25]]} color={C.yellow} radius={0.02} />
      <Wire points={[[1.1, 0.8, -0.3], [1.3, 0.5, -0.2], [1.3, -0.2, -0.25]]} color={C.green} radius={0.02} />

      {/* terminal blocks + ground bar + glands */}
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[-1.1 + i * 0.24, -0.62, -0.35]}>
          <mesh castShadow>
            <boxGeometry args={[0.2, 0.22, 0.24]} />
            <meshStandardMaterial color={i % 3 === 2 ? C.yellow : "#2fb36b"} roughness={0.5} />
          </mesh>
          <Screw position={[0, 0.12, 0]} r={0.026} />
        </group>
      ))}
      <mesh position={[0, -0.95, -0.4]} castShadow>
        <boxGeometry args={[2.6, 0.07, 0.14]} />
        <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
      </mesh>
      {[-0.9, -0.3, 0.3, 0.9].map((x, i) => (
        <Bolt key={i} position={[x, -0.9, -0.4]} r={0.04} h={0.04} />
      ))}
      {[-0.6, 0, 0.6].map((x, i) => (
        <mesh key={i} position={[x, -1.28, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.14, 6]} />
          <meshStandardMaterial color={C.rubber} roughness={0.6} />
        </mesh>
      ))}

      {/* signal tower */}
      <mesh position={[1.6, 1.5, -0.35]}>
        <cylinderGeometry args={[0.035, 0.045, 0.4, 10]} />
        <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
      </mesh>
      <group ref={tower} position={[1.6, 1.8, -0.35]}>
        {[C.red, C.yellow, C.green].map((col) => (
          <mesh key={col} position={[0, [C.red, C.yellow, C.green].indexOf(col) * 0.13, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.11, 18]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.3} transparent opacity={0.95} />
          </mesh>
        ))}
      </group>

      {labels && (
        <>
          <Label position={[-1.6, 1.5, 0]}>PLC + IO</Label>
          <Label position={[1.35, 0.45, 0]}>Relay bank</Label>
          <Label position={[0.9, -0.75, 0]}>Terminals</Label>
          <Label position={[-1.5, -0.3, 0]}>24V PSU</Label>
        </>
      )}
    </group>
  );
}

/* 6. Product dev — layered device stack with screws + guides */
function ProductDev({ animate, labels, exploded = false }: { animate: boolean; labels: boolean, exploded?: boolean }) {
  const top = useRef<THREE.Group>(null);
  const board = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const screws = useRef<THREE.Group>(null);
  const pcbLed = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = animate && !exploded ? clock.getElapsedTime() : 0;
    const expand = exploded ? 1.3 : (Math.sin(t) + 1) * 0.35;
    if (top.current) top.current.position.y = THREE.MathUtils.lerp(top.current.position.y, 0.2 + expand * 0.85, 0.08);
    if (board.current) board.current.position.y = THREE.MathUtils.lerp(board.current.position.y, 0, 0.08);
    if (bottom.current) bottom.current.position.y = THREE.MathUtils.lerp(bottom.current.position.y, -0.3 - expand * 0.85, 0.08);
    if (screws.current) {
      screws.current.children.forEach((s, i) => {
        const side = i % 2 ? 1 : -1;
        s.position.y = THREE.MathUtils.lerp(s.position.y, (exploded ? 1.6 : 0.55) + (i > 1 ? 0.12 : 0), 0.08);
        s.position.x = side * (exploded ? 1.5 : 1.1);
      });
    }
    if (pcbLed.current) pcbLed.current.emissiveIntensity = animate ? 1.4 + Math.sin(t * 6) : 1.4;
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* assembly guide rails */}
      {[[-0.65, -1], [0.65, -1], [-0.65, 1], [0.65, 1]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]}>
          <cylinderGeometry args={[0.012, 0.012, 3.4, 6]} />
          <meshBasicMaterial color={C.cyan} transparent opacity={exploded ? 0.5 : 0.14} />
        </mesh>
      ))}

      {/* top enclosure with ribs, grille, buttons, window */}
      <group ref={top} position={[0, 0.2, 0]}>
        <RoundedBox args={[1.6, 0.2, 2.4]} radius={0.05} castShadow>
          <meshStandardMaterial color={C.shell} transparent opacity={0.88} roughness={0.3} />
        </RoundedBox>
        {[-0.5, 0, 0.5].map((x, i) => (
          <mesh key={i} position={[x, -0.13, 0]}>
            <boxGeometry args={[0.06, 0.08, 2]} />
            <meshStandardMaterial color={C.shellDim} roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.11, -0.5]}>
          <boxGeometry args={[0.9, 0.02, 0.7]} />
          <meshPhysicalMaterial color="#9fc4ff" transparent opacity={0.5} roughness={0.05} />
        </mesh>
        {[-0.25, 0, 0.25].map((x, i) => (
          <mesh key={i} position={[x, 0.12, 0.75]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.05, 20]} />
            <meshStandardMaterial color={i === 1 ? C.orange : C.rubber} roughness={0.45} />
          </mesh>
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[-0.55 + (i % 4) * 0.12, 0.105, 0.25 + Math.floor(i / 4) * 0.14]}>
            <cylinderGeometry args={[0.028, 0.028, 0.02, 10]} />
            <meshStandardMaterial color={C.rubber} roughness={0.7} />
          </mesh>
        ))}
        <ScreenText text="RALYPTO" position={[0, 0.115, -1.0]} height={0.09} rotation={[-Math.PI / 2, 0, 0]} />
        {labels && <Label position={[-1.7, 0.1, 0]}>Enclosure top</Label>}
      </group>

      {/* PCB stack with components */}
      <group ref={board}>
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.05, 2.2]} />
          <meshStandardMaterial color={C.pcb} roughness={0.55} />
        </mesh>
        {[[-0.4, -0.7, 0.5, 0.03], [0.2, 0.2, 0.03, 0.6]].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0.03, z]}>
            <boxGeometry args={[w, 0.008, d]} />
            <meshStandardMaterial color="#d8b13a" metalness={0.7} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, 0.07, -0.6]} castShadow>
          <boxGeometry args={[0.6, 0.1, 0.6]} />
          <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0.4, 0.08, 0.5]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.15, 18]} />
          <meshStandardMaterial color={C.orange} roughness={0.4} />
        </mesh>
        <mesh position={[-0.4, 0.06, 0.4]}>
          <boxGeometry args={[0.25, 0.06, 0.25]} />
          <meshStandardMaterial color={C.dark} roughness={0.5} />
        </mesh>
        <mesh position={[-0.4, 0.09, 0.72]} castShadow>
          <boxGeometry args={[0.18, 0.07, 0.1]} />
          <meshStandardMaterial color="#8f99b3" metalness={0.9} roughness={0.25} />
        </mesh>
        {[-0.2, 0, 0.2].map((x, i) => (
          <mesh key={i} position={[x, 0.05, -0.05]}>
            <boxGeometry args={[0.1, 0.04, 0.06]} />
            <meshStandardMaterial color="#d9c9a3" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0.55, 0.06, -0.85]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial ref={pcbLed} color={C.blue} emissive={C.blue} emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[-0.55, 0.05, -0.9]}>
          <boxGeometry args={[0.12, 0.05, 0.2]} />
          <meshStandardMaterial color={C.ink} roughness={0.5} />
        </mesh>
        {labels && <Label position={[1.7, 0, 0]}>Custom PCB</Label>}
      </group>

      {/* battery + bottom shell */}
      <group ref={bottom} position={[0, -0.3, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[1.15, 0.12, 1.7]} />
          <meshStandardMaterial color={C.dark} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.345, 0]}>
          <boxGeometry args={[0.9, 0.015, 1.4]} />
          <meshStandardMaterial color={C.yellow} roughness={0.5} />
        </mesh>
        <ScreenText text="Li-ion 2000mAh" position={[0, 0.36, 0]} height={0.09} rotation={[-Math.PI / 2, 0, 0]} />
        {[0.45, -0.45].map((x, i) => (
          <mesh key={i} position={[x, 0.3, 0.95]}>
            <boxGeometry args={[0.12, 0.05, 0.08]} />
            <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
        <RoundedBox args={[1.6, 0.2, 2.4]} radius={0.05} castShadow>
          <meshStandardMaterial color={C.shell} roughness={0.35} />
        </RoundedBox>
        {[-0.8, 0.8].map((x, i) =>
          [-0.5, 0, 0.5].map((z, j) => (
            <mesh key={`${i}-${j}`} position={[x * 0.85, -0.05, z]}>
              <boxGeometry args={[0.12, 0.02, 0.3]} />
              <meshStandardMaterial color={C.rubber} roughness={0.7} />
            </mesh>
          ))
        )}
        {[[-0.65, -1], [0.65, -1], [-0.65, 1], [0.65, 1]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.13, z]}>
            <cylinderGeometry args={[0.07, 0.08, 0.06, 12]} />
            <meshStandardMaterial color={C.rubber} roughness={0.8} />
          </mesh>
        ))}
        {labels && <Label position={[-1.7, -0.15, 0]}>Battery + base</Label>}
      </group>

      {/* floating assembly screws */}
      <group ref={screws}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[(i % 2 ? 1 : -1) * 1.1, 0.55 + (i > 1 ? 0.12 : 0), (i < 2 ? -1 : 1) * 0.9]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.16, 6]} />
              <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 14]} />
              <meshStandardMaterial color={C.metal} metalness={0.9} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* extrusion beam with slot lines */
function Extrusion({ position, size, axis = "x", ghost = false }: {
  position: [number, number, number]; size: number; axis?: "x" | "y" | "z"; ghost?: boolean;
}) {
  const dims: [number, number, number] =
    axis === "x" ? [size, 0.12, 0.12] : axis === "y" ? [0.12, size, 0.12] : [0.12, 0.12, size];
  const slotDims: [number, number, number] =
    axis === "x" ? [size * 0.96, 0.015, 0.03] : axis === "y" ? [0.03, size * 0.96, 0.015] : [0.03, 0.015, size * 0.96];
  return (
    <group position={position}>
      <mesh castShadow={!ghost}>
        <boxGeometry args={dims} />
        <meshStandardMaterial color="#15171f" transparent={ghost} opacity={ghost ? 0 : 1} metalness={0.6} roughness={0.45} depthWrite={!ghost} />
        {ghost && <Edges color="#55aaff" />}
      </mesh>
      {!ghost && (
        <mesh position={[0, dims[1] / 2, 0]}>
          <boxGeometry args={slotDims} />
          <meshStandardMaterial color="#2c313f" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}

/* 7. 3D printing — full printer that builds a part layer by layer */
function ThreeDPrinter({ animate, labels }: { animate: boolean; labels: boolean }) {
  const [phase, setPhase] = useState(0);
  const headRef = useRef<THREE.Group>(null);
  const gantryRef = useRef<THREE.Group>(null);
  const fanRef = useRef<THREE.Mesh>(null);
  const spoolRef = useRef<THREE.Group>(null);
  const nozzleMat = useRef<THREE.MeshStandardMaterial>(null);
  const statusMat = useRef<THREE.MeshStandardMaterial>(null);
  const progress = useRef(0);

  useEffect(() => {
    if (!animate) return;
    const id = setInterval(() => setPhase((p) => (p + 1) % 7), 2200);
    return () => clearInterval(id);
  }, [animate]);

  const isBlueprint = phase === 0;
  const isReveal = phase >= 1;
  const isPrinting = phase >= 2 && phase <= 4;
  const isFinished = phase >= 4;
  const target = phase <= 1 ? 0 : phase === 2 ? 0.2 : phase === 3 ? 0.55 : 1;

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.getElapsedTime();
    progress.current = THREE.MathUtils.lerp(progress.current, target, 0.04);
    const p = progress.current;
    const printing = isPrinting;
    if (gantryRef.current) gantryRef.current.position.y = 0.55 + p * 0.55;
    if (headRef.current) {
      headRef.current.position.x = printing ? Math.sin(t * 5) * 0.42 : 0;
      headRef.current.position.z = printing ? Math.cos(t * 3.4) * 0.3 : 0;
    }
    if (fanRef.current && (printing || isFinished)) fanRef.current.rotation.z = t * 25;
    if (spoolRef.current && printing) spoolRef.current.rotation.z = t * 0.4;
    if (nozzleMat.current) nozzleMat.current.emissiveIntensity = printing ? 2.4 : isFinished ? 0.4 : 0.1;
    if (statusMat.current) {
      statusMat.current.color.set(isFinished ? C.green : printing ? C.orange : C.blue);
      statusMat.current.emissive.set(isFinished ? C.green : printing ? C.orange : C.blue);
      statusMat.current.emissiveIntensity = 1.8;
    }
  });

  const workflowStates = [
    "Initializing CAD model...",
    "System ready · homing axes",
    "Slicing → first layer",
    "Printing layer-by-layer",
    "Print complete · cooling",
    "Part ready for inspection",
    "Part ready for inspection",
  ];

  const ghost = isBlueprint;
  const headY = 0.62;

  return (
    <group position={[0, -0.6, 0]}>
      {/* feet + base frame */}
      {[[-0.85, -0.65], [0.85, -0.65], [-0.85, 0.65], [0.85, 0.65]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.04, z]}>
          <cylinderGeometry args={[0.09, 0.11, 0.08, 14]} />
          <meshStandardMaterial color={C.rubber} roughness={0.7} />
        </mesh>
      ))}
      <Extrusion position={[-0.85, 0.14, 0]} size={1.5} axis="z" ghost={ghost} />
      <Extrusion position={[0.85, 0.14, 0]} size={1.5} axis="z" ghost={ghost} />
      <Extrusion position={[0, 0.14, -0.68]} size={1.85} axis="x" ghost={ghost} />
      <Extrusion position={[0, 0.14, 0.68]} size={1.85} axis="x" ghost={ghost} />
      {/* uprights + top beam + brackets */}
      <Extrusion position={[-0.85, 1.2, -0.62]} size={2.0} axis="y" ghost={ghost} />
      <Extrusion position={[0.85, 1.2, -0.62]} size={2.0} axis="y" ghost={ghost} />
      <Extrusion position={[0, 2.22, -0.62]} size={1.85} axis="x" ghost={ghost} />
      {[[-0.85, -0.62], [0.85, -0.62]].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 0.32, z]}>
            <boxGeometry args={[0.16, 0.16, 0.05]} />
            <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
          </mesh>
          <Bolt position={[x, 0.32, z + 0.04]} rotation={[Math.PI / 2, 0, 0]} r={0.03} h={0.03} />
        </group>
      ))}
      {/* Z lead screws + motors */}
      {isReveal && (
        <>
          {[-0.85, 0.85].map((x, i) => (
            <group key={i}>
              <mesh position={[x, 1.15, -0.42]}>
                <cylinderGeometry args={[0.032, 0.032, 1.8, 12]} />
                <meshStandardMaterial color={C.metal} metalness={0.9} roughness={0.25} />
              </mesh>
              <mesh position={[x, 0.28, -0.42]} castShadow>
                <boxGeometry args={[0.22, 0.22, 0.22]} />
                <meshStandardMaterial color={C.rubber} roughness={0.6} />
              </mesh>
              <mesh position={[x, 0.42, -0.42]}>
                <cylinderGeometry args={[0.05, 0.05, 0.08, 12]} />
                <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
              </mesh>
            </group>
          ))}
          {/* LED strip */}
          <mesh position={[0, 2.14, -0.62]}>
            <boxGeometry args={[1.6, 0.025, 0.05]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2} />
          </mesh>
        </>
      )}

      {/* X gantry (rises as the part grows) */}
      {isReveal && (
        <group ref={gantryRef} position={[0, 0.55, 0]}>
          <mesh position={[0, 0.45, -0.45]} castShadow>
            <boxGeometry args={[1.7, 0.1, 0.1]} />
            <meshStandardMaterial color="#15171f" metalness={0.6} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.51, -0.45]}>
            <boxGeometry args={[1.6, 0.015, 0.04]} />
            <meshStandardMaterial color={C.rubber} roughness={0.7} />
          </mesh>
          {[-0.78, 0.78].map((x, i) => (
            <mesh key={i} position={[x, 0.45, -0.43]} castShadow>
              <boxGeometry args={[0.16, 0.2, 0.16]} />
              <meshStandardMaterial color={C.dark} metalness={0.5} roughness={0.45} />
            </mesh>
          ))}
          {/* print head */}
          <group ref={headRef} position={[0, headY - 0.55, 0.32]}>
            <mesh position={[0, 0, -0.12]} castShadow>
              <boxGeometry args={[0.24, 0.3, 0.06]} />
              <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
            </mesh>
            {[-0.06, -0.02, 0.02, 0.06].map((dx, i) => (
              <mesh key={i} position={[dx, 0.06, -0.05]}>
                <boxGeometry args={[0.025, 0.14, 0.1]} />
                <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.3} />
              </mesh>
            ))}
            {/* fan + grill + blades */}
            <mesh position={[0, 0.05, 0.05]} castShadow>
              <boxGeometry args={[0.2, 0.2, 0.07]} />
              <meshStandardMaterial color={C.ink} roughness={0.5} />
            </mesh>
            <mesh ref={fanRef} position={[0, 0.05, 0.09]}>
              <boxGeometry args={[0.14, 0.03, 0.01]} />
              <meshStandardMaterial color={C.metal} metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.05, 0.09]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.075, 0.012, 8, 20]} />
              <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
            </mesh>
            {/* sock + block + nozzle + probe + duct */}
            <mesh position={[0, -0.12, -0.02]} castShadow>
              <boxGeometry args={[0.15, 0.1, 0.13]} />
              <meshStandardMaterial color="#8a5a2b" roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.19, -0.02]}>
              <boxGeometry args={[0.09, 0.05, 0.08]} />
              <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.24, -0.02]}>
              <cylinderGeometry args={[0.012, 0.035, 0.06, 12]} />
              <meshStandardMaterial ref={nozzleMat} color={C.brass} metalness={0.9} roughness={0.25} emissive={C.orange} emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.14, -0.14, -0.02]}>
              <cylinderGeometry args={[0.025, 0.025, 0.12, 10]} />
              <meshStandardMaterial color={C.ink} roughness={0.5} />
            </mesh>
            <mesh position={[-0.13, -0.1, 0.04]} rotation={[0, 0, 0.5]}>
              <boxGeometry args={[0.06, 0.16, 0.1]} />
              <meshStandardMaterial color={C.blue} roughness={0.45} />
            </mesh>
            <mesh position={[0.19, 0.1, -0.1]} castShadow>
              <boxGeometry args={[0.14, 0.14, 0.14]} />
              <meshStandardMaterial color={C.rubber} roughness={0.6} />
            </mesh>
          </group>
        </group>
      )}

      {/* bed + clips + knobs + growing part */}
      {isReveal && (
        <group>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[1.05, 0.05, 1.05]} />
            <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.29, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.95, 0.04, 0.95]} />
            <meshStandardMaterial color="#1d2230" roughness={0.5} />
          </mesh>
          {[-0.3, 0, 0.3].map((x, i) => (
            <mesh key={i} position={[x, 0.312, 0]}>
              <boxGeometry args={[0.008, 0.004, 0.9]} />
              <meshStandardMaterial color="#39415a" roughness={0.6} />
            </mesh>
          ))}
          {[-0.4, 0.4].map((x, i) => (
            <mesh key={i} position={[x, 0.31, 0.45]}>
              <boxGeometry args={[0.08, 0.04, 0.06]} />
              <meshStandardMaterial color={C.orange} roughness={0.4} />
            </mesh>
          ))}
          {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z], i) => (
            <mesh key={i} position={[x, 0.19, z]}>
              <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
              <meshStandardMaterial color={C.rubber} roughness={0.7} />
            </mesh>
          ))}
          {/* skirt + growing layers */}
          <PrintedPart progressRef={progress} />
        </group>
      )}

      {/* spool + PTFE tube */}
      {isReveal && (
        <group>
          <mesh position={[0, 2.42, -0.62]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 10]} />
            <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
          </mesh>
          <group ref={spoolRef} position={[0, 2.42, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
            {[-0.11, 0.11].map((z, i) => (
              <mesh key={i} position={[0, 0, z]}>
                <cylinderGeometry args={[0.36, 0.36, 0.03, 32]} />
                <meshStandardMaterial color={C.rubber} roughness={0.6} />
              </mesh>
            ))}
            {[0.29, 0.26, 0.23].map((r, i) => (
              <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r, 0.042, 10, 36]} />
                <meshStandardMaterial color={C.orange} roughness={0.45} />
              </mesh>
            ))}
          </group>
          <Wire points={[[0.2, 2.3, -0.42], [0.35, 1.8, -0.35], [0.3, 1.2, -0.3]]} color="#dfe6f5" radius={0.02} />
        </group>
      )}

      {/* control box + PSU */}
      {isReveal && (
        <>
          <group position={[1.25, 0.5, 0.45]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.72, 0.5]} />
              <meshStandardMaterial color={C.dark} metalness={0.4} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.15, 0.26]}>
              <boxGeometry args={[0.32, 0.22, 0.02]} />
              <meshStandardMaterial color="#0a1226" roughness={0.2} />
            </mesh>
            <ScreenText text={phase >= 4 ? "DONE" : `${Math.round(target * 100)}%`} position={[0, 0.15, 0.275]} height={0.1} />
            <mesh position={[0.12, -0.18, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.05, 16]} />
              <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[-0.12, -0.18, 0.26]}>
              <sphereGeometry args={[0.035, 10, 10]} />
              <meshStandardMaterial ref={statusMat} color={C.blue} emissive={C.blue} emissiveIntensity={1.8} />
            </mesh>
          </group>
          <group position={[-1.2, 0.42, -0.2]}>
            <mesh castShadow>
              <boxGeometry args={[0.35, 0.5, 0.6]} />
              <meshStandardMaterial color={C.steel} metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.05, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.09, 0.014, 8, 24]} />
              <meshStandardMaterial color={C.ink} roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.15, 0.31]}>
              <boxGeometry args={[0.08, 0.05, 0.02]} />
              <meshStandardMaterial color={C.red} roughness={0.5} />
            </mesh>
          </group>
        </>
      )}

      {/* floating workflow status */}
      <group position={[0, 2.75, 0]}>
        <ScreenText text={workflowStates[phase]} position={[0, 0, 0]} height={0.13} />
      </group>

      {labels && (
        <>
          <Label position={[-1.35, 2.2, -0.4]}>Filament spool</Label>
          <Label position={[-1.2, 0.35, 0.6]}>Heated bed</Label>
          {isFinished && <Label position={[0, 1.15, 0.4]}>Finished part</Label>}
          {isPrinting && <Label position={[0.9, 1.35, 0.2]}>Hotend 210C</Label>}
        </>
      )}
    </group>
  );
}

function PrintedPart({ progressRef }: { progressRef: React.MutableRefObject<number> }) {
  const layers = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!layers.current) return;
    const n = progressRef.current * 8;
    layers.current.children.forEach((m, i) => { m.visible = n > i; });
  });
  return (
    <group position={[0, 0.31, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[0.42, 0.46, 40]} />
        <meshBasicMaterial color={C.orange} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <group ref={layers}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[0, 0.03 + i * 0.055, 0]} castShadow>
            <cylinderGeometry args={[0.28 - (i % 2) * 0.008, 0.28 - ((i + 1) % 2) * 0.008, 0.055, 32]} />
            <meshStandardMaterial color={i === 7 ? C.orangeHot : C.orange} roughness={0.42} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function ShowcaseScene({ model, labels, animate, exploded = false }: { model: string; labels: boolean; animate: boolean, exploded?: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4, 3, 5], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
    >
      <StageRig floorY={-1.85} />

      {model === "cad" && <CadMechanism animate={animate} labels={labels} exploded={exploded} />}
      {model === "iot" && <IoTDevice animate={animate} labels={labels} />}
      {model === "robotics" && <RoboticsSim animate={animate} labels={labels} />}
      {model === "vision" && <VisionSystem animate={animate} labels={labels} />}
      {model === "automation" && <AutomationCabinet animate={animate} labels={labels} />}
      {model === "product" && <ProductDev animate={animate} labels={labels} exploded={exploded} />}
      {model === "3d-printing" && <ThreeDPrinter animate={animate} labels={labels} />}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={animate && !exploded}
        autoRotateSpeed={0.8}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.8}
      />
    </Canvas>
  );
}
