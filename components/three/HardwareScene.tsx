"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Grid, OrbitControls, RoundedBox, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/* Highly detailed hardware models built from primitives — no model files needed.
   Swap any of them for a real exported model (.glb) later with drei's useGLTF. */

export type ModelId = "arm" | "meter" | "controller";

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
  pcb: "#0e6b4e",
  pcbDark: "#0a4f3a",
  brass: "#c9a227",
  rubber: "#232838",
  red: "#ff3d5a",
  green: "#2fe08c",
  yellow: "#ffd23d",
};

/* Text drawn onto a canvas and used as a texture, so labels live inside the 3D scene. */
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

function ScreenText({
  text,
  position,
  height,
  rotation = [0, 0, 0],
}: {
  text: string;
  position: [number, number, number];
  height: number;
  rotation?: [number, number, number];
}) {
  const { tex, aspect } = useTextTexture(text, false);
  return (
    <mesh position={position} rotation={new THREE.Euler(...rotation)}>
      <planeGeometry args={[height * aspect, height]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

/* ---------- shared detail helpers ---------- */

function Bolt({
  position,
  rotation = [0, 0, 0],
  r = 0.07,
  h = 0.06,
  color = C.steel,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  r?: number;
  h?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r, h, 6]} />
        <meshStandardMaterial color={color} metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, h / 2 + 0.004, 0]}>
        <cylinderGeometry args={[r * 0.45, r * 0.45, 0.012, 12]} />
        <meshStandardMaterial color="#2c3242" metalness={0.6} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Screw({
  position,
  rotation = [0, 0, 0],
  r = 0.045,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  r?: number;
}) {
  return (
    <group position={position} rotation={new THREE.Euler(...rotation)}>
      <mesh castShadow>
        <cylinderGeometry args={[r, r, 0.03, 16]} />
        <meshStandardMaterial color="#b9c2d6" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.016, 0]}>
        <boxGeometry args={[r * 1.5, 0.01, r * 0.32]} />
        <meshStandardMaterial color="#333a4e" metalness={0.5} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Wire({
  points,
  color,
  radius = 0.03,
}: {
  points: [number, number, number][];
  color: string;
  radius?: number;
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

/* Procedural PCB silkscreen + traces texture. */
function usePcbTexture() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = C.pcb;
    ctx.fillRect(0, 0, 512, 320);
    // subtle solder-mask noise
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.05)";
      ctx.fillRect(Math.random() * 512, Math.random() * 320, 2, 2);
    }
    // traces
    ctx.strokeStyle = "#d8b13a";
    ctx.lineWidth = 3;
    const traces: [number, number, number, number][] = [
      [40, 60, 200, 60], [200, 60, 200, 140], [40, 120, 150, 120],
      [300, 250, 470, 250], [380, 250, 380, 120], [120, 250, 120, 180],
      [250, 40, 470, 40], [470, 40, 470, 120], [60, 200, 260, 200],
    ];
    traces.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      [x1, x2].forEach((x, k) => {
        ctx.beginPath();
        ctx.arc(k ? x2 : x1, k ? y2 : y1, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#e8c84a";
        ctx.fill();
      });
      ctx.strokeStyle = "#d8b13a";
    });
    // silkscreen
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, 120, 70);
    ctx.strokeRect(350, 150, 130, 90);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "700 22px Arial";
    ctx.fillText("RALYPTO CTRL-01", 34, 128);
    ctx.font = "400 16px Arial";
    ctx.fillText("REV C · 2026", 352, 228);
    ctx.fillText("J3  J4  J5  J6", 300, 282);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/* Cinematic stage: key + rims, blueprint grid floor, soft shadow, drifting sparks. */
function StageRig({ floorY = -1.46 }: { floorY?: number }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <directionalLight position={[-6, 3, -4]} intensity={0.6} color="#bcd0ff" />
      <pointLight position={[-3.5, 1.6, 3.5]} intensity={7} color={C.orange} distance={13} />
      <pointLight position={[3.5, 2.2, -3]} intensity={9} color={C.blue} distance={15} />
      <Grid
        position={[0, floorY, 0]}
        args={[14, 14]}
        cellSize={0.55}
        cellThickness={0.6}
        cellColor="#2c4a86"
        sectionSize={2.75}
        sectionThickness={1.1}
        sectionColor="#6f8fd6"
        fadeDistance={16}
        fadeStrength={2.2}
        followCamera={false}
        infiniteGrid
      />
      <ContactShadows position={[0, floorY + 0.02, 0]} opacity={0.55} scale={10} blur={2.6} far={4} color="#0a1230" />
      <Sparkles count={42} scale={[9, 4.5, 9]} position={[0, 1.6, 0]} size={2.2} speed={0.25} opacity={0.5} color="#9db8ff" />
    </>
  );
}

/* ---------- 1. Robot arm: fully dressed 4-axis arm ---------- */
function RobotArm({ animate, labels }: { animate: boolean; labels: boolean }) {
  const turn = useRef<THREE.Group>(null);
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const wrist = useRef<THREE.Group>(null);
  const f1 = useRef<THREE.Group>(null);
  const f2 = useRef<THREE.Group>(null);
  const curl1 = useRef<THREE.Group>(null);
  const curl2 = useRef<THREE.Group>(null);
  const statusLed = useRef<THREE.MeshStandardMaterial>(null);
  const ringMat = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = animate ? clock.getElapsedTime() : 1.2;
    if (turn.current) turn.current.rotation.y = Math.sin(t * 0.45) * 0.9;
    if (shoulder.current) shoulder.current.rotation.z = Math.sin(t * 0.7) * 0.3 - 0.25;
    if (elbow.current) elbow.current.rotation.z = Math.sin(t * 0.7 + 1.1) * 0.45 + 1.0;
    if (wrist.current) wrist.current.rotation.z = Math.sin(t * 0.7 + 2.2) * 0.4 + 0.3;

    const open = 0.1 + (Math.sin(t * 1.4) + 1) * 0.055;
    if (f1.current) f1.current.position.x = -open;
    if (f2.current) f2.current.position.x = open;
    const curl = 0.25 + (1 - (open - 0.1) / 0.11) * 0.35;
    if (curl1.current) curl1.current.rotation.z = -curl;
    if (curl2.current) curl2.current.rotation.z = curl;
    if (statusLed.current) statusLed.current.emissiveIntensity = animate ? 1.4 + Math.sin(t * 5) * 1.1 : 1.4;
    if (ringMat.current) ringMat.current.emissiveIntensity = animate ? 0.7 + Math.sin(t * 2) * 0.35 : 0.7;
  });

  const baseBolts = useMemo(
    () => Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 1.32, 0.05, Math.sin(a) * 1.32] as [number, number, number];
    }),
    []
  );

  return (
    <group position={[0, -1.4, 0]}>
      {/* mounting plate + bolt circle */}
      <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.12, 3.1]} />
        <meshStandardMaterial color={C.rubber} metalness={0.4} roughness={0.6} />
      </mesh>
      {baseBolts.map((p, i) => (
        <Bolt key={i} position={[p[0], 0.07, p[2]]} r={0.075} />
      ))}
      {/* pedestal + gear ring */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[1, 1.15, 0.24, 48]} />
        <meshStandardMaterial color={C.dark} metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.95, 0.055, 12, 64]} />
        <meshStandardMaterial color={C.steel} metalness={0.9} roughness={0.3} />
      </mesh>
      {/* side control box with status LED */}
      <mesh position={[1.05, 0.14, 0.55]} castShadow>
        <boxGeometry args={[0.34, 0.22, 0.5]} />
        <meshStandardMaterial color={C.ink} metalness={0.3} roughness={0.6} />
      </mesh>
      <mesh position={[1.05, 0.2, 0.81]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial ref={statusLed} color={C.green} emissive={C.green} emissiveIntensity={1.6} />
      </mesh>
      <Wire points={[[1.05, 0.05, 0.35], [0.9, -0.02, 0.1], [0.55, 0.1, -0.3]]} color="#0c0e16" radius={0.035} />

      <group ref={turn} position={[0, 0.24, 0]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.6, 0.7, 0.36, 48]} />
          <meshStandardMaterial color={C.shell} roughness={0.3} metalness={0.15} />
        </mesh>
        {/* glowing rotation scale ring */}
        <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.022, 8, 64]} />
          <meshStandardMaterial ref={ringMat} color={C.orange} emissive={C.orange} emissiveIntensity={0.8} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.62, 0.36, Math.sin(a) * 0.62]}>
              <boxGeometry args={[0.03, 0.012, 0.07]} />
              <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
            </mesh>
          );
        })}

        <group ref={shoulder} position={[0, 0.5, 0]}>
          {/* servo housing with fins + caps */}
          <mesh castShadow>
            <boxGeometry args={[0.72, 0.52, 0.64]} />
            <meshStandardMaterial color={C.dark} metalness={0.45} roughness={0.5} />
          </mesh>
          {[-0.37, 0.37].map((z) => (
            <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.1, 32]} />
              <meshStandardMaterial color={C.orange} roughness={0.35} metalness={0.25} />
            </mesh>
          ))}
          {[-0.37, 0.37].map((z) =>
            [0, 1, 2].map((k) => {
              const a = (k / 3) * Math.PI * 2;
              return (
                <Screw
                  key={`${z}-${k}`}
                  position={[Math.cos(a) * 0.17, Math.sin(a) * 0.17, z + (z > 0 ? 0.05 : -0.05)]}
                  rotation={[Math.PI / 2, 0, 0]}
                  r={0.03}
                />
              );
            })
          )}
          {[-0.2, -0.1, 0, 0.1, 0.2].map((y) => (
            <mesh key={y} position={[0.38, y, 0]}>
              <boxGeometry args={[0.06, 0.045, 0.5]} />
              <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 0.18, 0.33]}>
            <sphereGeometry args={[0.035, 10, 10]} />
            <meshStandardMaterial color={C.cyan} emissive={C.cyan} emissiveIntensity={2} />
          </mesh>
          {/* upper arm shell + side plate + screws */}
          <RoundedBox args={[0.34, 1.7, 0.34]} radius={0.1} position={[0, 0.95, 0]} castShadow>
            <meshStandardMaterial color={C.shell} roughness={0.3} metalness={0.15} />
          </RoundedBox>
          <mesh position={[0.18, 0.95, 0]}>
            <boxGeometry args={[0.02, 1.2, 0.2]} />
            <meshStandardMaterial color={C.shellDim} metalness={0.4} roughness={0.4} />
          </mesh>
          {[[0.5, 0.08], [1.4, 0.08], [0.5, -0.08], [1.4, -0.08]].map(([y, z], i) => (
            <Screw key={i} position={[0.195, y, z]} rotation={[0, 0, -Math.PI / 2]} r={0.028} />
          ))}
          <Wire points={[[-0.2, 0.2, -0.3], [-0.24, 0.9, -0.3], [-0.2, 1.55, -0.24]]} color="#141828" radius={0.032} />
          {[0.6, 1.2].map((y) => (
            <mesh key={y} position={[-0.22, y, -0.29]}>
              <boxGeometry args={[0.08, 0.05, 0.08]} />
              <meshStandardMaterial color={C.orange} roughness={0.4} />
            </mesh>
          ))}

          <group ref={elbow} position={[0, 1.8, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.56, 0.42, 0.5]} />
              <meshStandardMaterial color={C.dark} metalness={0.45} roughness={0.5} />
            </mesh>
            {[-0.29, 0.29].map((z) => (
              <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.22, 0.09, 32]} />
                <meshStandardMaterial color={C.orange} roughness={0.35} metalness={0.25} />
              </mesh>
            ))}
            {[-0.14, -0.05, 0.05, 0.14].map((y) => (
              <mesh key={y} position={[0.3, y, 0]}>
                <boxGeometry args={[0.05, 0.04, 0.4]} />
                <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
              </mesh>
            ))}
            <RoundedBox args={[0.28, 1.35, 0.28]} radius={0.08} position={[0, 0.78, 0]} castShadow>
              <meshStandardMaterial color={C.shell} roughness={0.3} metalness={0.15} />
            </RoundedBox>
            <mesh position={[0.15, 0.78, 0]}>
              <boxGeometry args={[0.02, 0.95, 0.16]} />
              <meshStandardMaterial color={C.shellDim} metalness={0.4} roughness={0.4} />
            </mesh>
            <Wire points={[[-0.17, 0.15, -0.22], [-0.19, 0.7, -0.24], [-0.15, 1.2, -0.2]]} color="#141828" radius={0.026} />

            <group ref={wrist} position={[0, 1.45, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.16, 32, 32]} />
                <meshStandardMaterial color={C.dark} metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.16, 0.03, 10, 32]} />
                <meshStandardMaterial color={C.steel} metalness={0.9} roughness={0.25} />
              </mesh>
              {/* wrist inspection camera */}
              <mesh position={[0, 0.1, 0.19]} castShadow>
                <boxGeometry args={[0.2, 0.13, 0.1]} />
                <meshStandardMaterial color={C.ink} metalness={0.4} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.1, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.055, 0.065, 0.05, 20]} />
                <meshStandardMaterial color="#05070f" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.1, 0.278]}>
                <circleGeometry args={[0.038, 20]} />
                <meshStandardMaterial color={C.blue} emissive={C.blue} emissiveIntensity={1.2} roughness={0.15} />
              </mesh>
              {/* gripper palm + two articulated fingers */}
              <mesh position={[0, 0.3, 0]} castShadow>
                <boxGeometry args={[0.34, 0.1, 0.26]} />
                <meshStandardMaterial color={C.rubber} metalness={0.5} roughness={0.5} />
              </mesh>
              {([[-1, f1, curl1], [1, f2, curl2]] as const).map(([side, gref, cref]) => (
                <group key={side} ref={gref} position={[side * 0.12, 0.35, 0]}>
                  <mesh position={[0, 0.14, 0]} castShadow>
                    <boxGeometry args={[0.07, 0.3, 0.15]} />
                    <meshStandardMaterial color={C.metal} metalness={0.8} roughness={0.28} />
                  </mesh>
                  <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.045, 0.045, 0.17, 16]} />
                    <meshStandardMaterial color={C.dark} metalness={0.6} roughness={0.4} />
                  </mesh>
                  <group ref={cref} position={[0, 0.29, 0]}>
                    <mesh position={[0, 0.12, 0]} castShadow>
                      <boxGeometry args={[0.06, 0.26, 0.13]} />
                      <meshStandardMaterial color={C.metal} metalness={0.8} roughness={0.28} />
                    </mesh>
                    <mesh position={[-side * 0.035, 0.12, 0]}>
                      <boxGeometry args={[0.018, 0.2, 0.1]} />
                      <meshStandardMaterial color="#101320" roughness={0.9} />
                    </mesh>
                  </group>
                </group>
              ))}
              {labels && <Label position={[0.55, 0.55, 0]}>Gripper + camera</Label>}
            </group>
            {labels && <Label position={[0.6, 0.1, 0]}>Elbow servo</Label>}
          </group>
          {labels && <Label position={[0.68, 0.1, 0]}>Shoulder servo</Label>}
        </group>
      </group>
      {labels && <Label position={[1.45, 0.15, 0]}>Turntable base</Label>}
    </group>
  );
}

/* ---------- 2. Smart water meter: fully dressed IoT device ---------- */
function SmartMeter({ animate, labels }: { animate: boolean; labels: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const turbine = useRef<THREE.Group>(null);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  const wifi = useRef<THREE.Group>(null);

  useFrame(({ clock }, dt) => {
    if (!animate) return;
    const t = clock.getElapsedTime();
    if (ring.current) ring.current.rotation.z -= dt * 1.6;
    if (turbine.current) turbine.current.rotation.x += dt * 7;
    if (led.current) led.current.emissiveIntensity = 1 + Math.sin(t * 4) * 0.8;
    if (wifi.current) {
      wifi.current.children.forEach((bar, i) => {
        const m = (bar as THREE.Mesh).material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = (t * 2 + i * 0.7) % 3 > 1 ? 1.8 : 0.4;
      });
    }
  });

  return (
    <Float speed={animate ? 1.6 : 0} rotationIntensity={0.25} floatIntensity={0.6}>
      <group position={[0, 0.1, 0]}>
        {/* wall bracket + bolts */}
        <mesh position={[0, 0.1, -0.62]} castShadow>
          <boxGeometry args={[1.3, 2.5, 0.14]} />
          <meshStandardMaterial color={C.rubber} metalness={0.4} roughness={0.6} />
        </mesh>
        {[[-0.5, 1.1], [0.5, 1.1], [-0.5, -0.9], [0.5, -0.9]].map(([x, y], i) => (
          <Bolt key={i} position={[x, y, -0.54]} rotation={[Math.PI / 2, 0, 0]} r={0.06} />
        ))}

        {/* enclosure shells */}
        <RoundedBox args={[2, 2, 0.7]} radius={0.3} smoothness={6} castShadow>
          <meshStandardMaterial color={C.shell} roughness={0.28} metalness={0.12} />
        </RoundedBox>
        <mesh position={[0, 0, -0.36]}>
          <boxGeometry args={[1.7, 1.7, 0.05]} />
          <meshStandardMaterial color={C.shellDim} metalness={0.3} roughness={0.5} />
        </mesh>
        {/* gasket seam */}
        <mesh position={[0, 0, -0.12]}>
          <boxGeometry args={[2.01, 2.01, 0.03]} />
          <meshStandardMaterial color={C.rubber} roughness={0.8} />
        </mesh>
        <RoundedBox args={[1.96, 1.96, 0.66]} radius={0.28} smoothness={6}>
          <meshStandardMaterial color={C.shell} roughness={0.28} metalness={0.12} />
        </RoundedBox>

        {/* display bezel frame + glass */}
        {[[-0.78, 0, 0.06, 1.62], [0.78, 0, 0.06, 1.62], [0, 0.78, 1.62, 0.06], [0, -0.78, 1.62, 0.06]].map(
          ([x, y, w, h], i) => (
            <mesh key={i} position={[x, 0.1 + y, 0.36]}>
              <boxGeometry args={[w, h, 0.04]} />
              <meshStandardMaterial color={C.ink} metalness={0.4} roughness={0.4} />
            </mesh>
          )
        )}
        <mesh position={[0, 0.1, 0.36]}>
          <circleGeometry args={[0.72, 64]} />
          <meshStandardMaterial color="#070b18" roughness={0.15} metalness={0.3} />
        </mesh>
        {/* tick marks around dial */}
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.64, 0.1 + Math.sin(a) * 0.64, 0.365]} rotation={[0, 0, a]}>
              <boxGeometry args={[i % 6 === 0 ? 0.05 : 0.025, 0.012, 0.005]} />
              <meshStandardMaterial color={i % 6 === 0 ? C.orange : "#3d4a6b"} emissive={i % 6 === 0 ? C.orange : "#000"} emissiveIntensity={0.6} />
            </mesh>
          );
        })}
        <mesh ref={ring} position={[0, 0.1, 0.38]}>
          <torusGeometry args={[0.56, 0.045, 16, 64, Math.PI * 1.5]} />
          <meshStandardMaterial color={C.blue} emissive={C.blue} emissiveIntensity={0.9} />
        </mesh>
        <ScreenText text="12.4 L" position={[0, 0.18, 0.4]} height={0.3} />
        <ScreenText text="TODAY · LEAK GUARD ON" position={[0, -0.18, 0.4]} height={0.09} />
        {/* wifi bars */}
        <group ref={wifi} position={[-0.52, -0.42, 0.37]}>
          {[0.08, 0.13, 0.18].map((h, i) => (
            <mesh key={i} position={[i * 0.09, h / 2, 0]}>
              <boxGeometry args={[0.06, h, 0.02]} />
              <meshStandardMaterial color={C.green} emissive={C.green} emissiveIntensity={1.4} />
            </mesh>
          ))}
        </group>
        {/* glass reflection */}
        <mesh position={[0.25, 0.35, 0.42]} rotation={[0, 0, -0.5]}>
          <planeGeometry args={[0.16, 0.9]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
        </mesh>

        {/* corner screws */}
        {[[-0.85, 0.85], [0.85, 0.85], [-0.85, -0.85], [0.85, -0.85]].map(([x, y], i) => (
          <Screw key={i} position={[x, y, 0.36]} rotation={[Math.PI / 2, 0, 0]} />
        ))}
        {/* side buttons */}
        {[0.35, 0.05].map((y, i) => (
          <mesh key={i} position={[1.01, y, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 20]} />
            <meshStandardMaterial color={i ? C.steel : C.orange} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
        {/* status LED */}
        <mesh position={[0.62, -0.62, 0.37]}>
          <cylinderGeometry args={[0.075, 0.075, 0.03, 20]} />
          <meshStandardMaterial color={C.ink} roughness={0.5} />
        </mesh>
        <mesh position={[0.62, -0.62, 0.39]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial ref={led} color={C.orange} emissive={C.orange} emissiveIntensity={1.4} />
        </mesh>
        {/* brand plate */}
        <mesh position={[-0.45, -0.72, 0.36]}>
          <boxGeometry args={[0.7, 0.18, 0.02]} />
          <meshStandardMaterial color={C.ink} roughness={0.5} />
        </mesh>
        <ScreenText text="AQUAPULSE" position={[-0.45, -0.72, 0.375]} height={0.08} />
        {/* antenna */}
        <mesh position={[0.72, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 0.12, 16]} />
          <meshStandardMaterial color={C.rubber} roughness={0.6} />
        </mesh>
        <mesh position={[0.72, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.42, 12]} />
          <meshStandardMaterial color={C.ink} roughness={0.5} />
        </mesh>
        <mesh position={[0.72, 1.53, 0]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={1.6} />
        </mesh>

        {/* water pipe + flanges + bolts */}
        <mesh position={[0, -1.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 3.6, 32]} />
          <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.25} />
        </mesh>
        {[-1.15, 1.15].map((x) => (
          <group key={x}>
            <mesh position={[x, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.33, 0.33, 0.12, 24]} />
              <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.3} />
            </mesh>
            {Array.from({ length: 6 }, (_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <Bolt
                  key={i}
                  position={[x + (x > 0 ? 0.07 : -0.07), -1.25 + Math.cos(a) * 0.26, Math.sin(a) * 0.26]}
                  rotation={[0, 0, Math.PI / 2]}
                  r={0.04}
                  h={0.05}
                />
              );
            })}
          </group>
        ))}
        {[-0.9, 0.9].map((x) => (
          <mesh key={x} position={[x, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.22, 6]} />
            <meshStandardMaterial color={C.orange} metalness={0.3} roughness={0.4} />
          </mesh>
        ))}
        {/* transparent flow cell + spinning turbine */}
        <mesh position={[0, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.21, 0.21, 0.72, 32, 1, true]} />
          <meshPhysicalMaterial color="#bfe3ff" transparent opacity={0.3} roughness={0.05} metalness={0} side={THREE.DoubleSide} />
        </mesh>
        <group ref={turbine} position={[0, -1.25, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.035, 0.035, 0.6, 12]} />
            <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.25} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[0, (i / 4) * Math.PI * 2, 0.5]}>
              <boxGeometry args={[0.5, 0.015, 0.13]} />
              <meshStandardMaterial color={C.cyan} metalness={0.5} roughness={0.3} />
            </mesh>
          ))}
        </group>
        {/* sensor clamp + cable */}
        <mesh position={[0, -1.02, 0]} castShadow>
          <boxGeometry args={[0.56, 0.26, 0.44]} />
          <meshStandardMaterial color={C.dark} metalness={0.4} roughness={0.5} />
        </mesh>
        <mesh position={[0.2, -0.95, 0.1]}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial color={C.green} emissive={C.green} emissiveIntensity={1.8} />
        </mesh>
        <mesh position={[-0.15, -0.88, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.1, 12]} />
          <meshStandardMaterial color={C.rubber} roughness={0.6} />
        </mesh>
        <Wire points={[[-0.15, -0.83, 0], [-0.3, -0.6, 0.1], [-0.25, -0.35, 0.2]]} color="#0c0e16" radius={0.028} />
        <mesh position={[0, -1.05, 0]}>
          <boxGeometry args={[0.5, 0.3, 0.4]} />
          <meshStandardMaterial color={C.dark} />
        </mesh>

        {labels && (
          <>
            <Label position={[1.55, 0.65, 0]}>Live usage display</Label>
            <Label position={[1.65, -1.25, 0]}>Turbine flow cell</Label>
            <Label position={[-1.55, -0.62, 0]}>Wi-Fi status LED</Label>
          </>
        )}
      </group>
    </Float>
  );
}

/* ---------- 3. Pump controller: fully dressed control panel ---------- */
function Controller({ animate, labels }: { animate: boolean; labels: boolean }) {
  const lid = useRef<THREE.Group>(null);
  const tower = useRef<THREE.Group>(null);
  const relayLed = useRef<THREE.MeshStandardMaterial>(null);
  const espLed = useRef<THREE.MeshStandardMaterial>(null);
  const pcbTex = usePcbTexture();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lid.current) lid.current.position.y = animate ? 1.35 + (Math.sin(t * 0.8) + 1) * 0.4 : 1.7;
    if (tower.current && animate) {
      tower.current.children.forEach((m, i) => {
        const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = Math.floor(t * 2) % 3 === i ? 2.4 : 0.25;
      });
    }
    if (relayLed.current && animate) relayLed.current.emissiveIntensity = Math.sin(t * 6) > 0 ? 2.2 : 0.25;
    if (espLed.current && animate) espLed.current.emissiveIntensity = Math.sin(t * 9) > 0.4 ? 2.4 : 0.2;
  });

  const terminalColors = [C.orange, C.blue, C.green, C.orange, C.blue, C.yellow];

  return (
    <group position={[0, -0.6, 0]} rotation={[0, -0.4, 0]}>
      {/* backplate + DIN rail */}
      <mesh position={[0, -0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.3, 0.1, 2.3]} />
        <meshStandardMaterial color={C.steel} metalness={0.75} roughness={0.35} />
      </mesh>
      {[[-1.5, -1.0], [1.5, -1.0], [-1.5, 1.0], [1.5, 1.0]].map(([x, z], i) => (
        <Screw key={i} position={[x, -0.22, z]} r={0.05} />
      ))}
      <mesh position={[0, -0.18, -0.72]} castShadow>
        <boxGeometry args={[2.9, 0.09, 0.32]} />
        <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.3} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-1.2 + i * 0.3, -0.13, -0.72]}>
          <boxGeometry args={[0.1, 0.02, 0.2]} />
          <meshStandardMaterial color="#3a4155" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}

      {/* case base + gasket */}
      <RoundedBox args={[3, 0.5, 2]} radius={0.12} position={[0, 0, 0]} castShadow>
        <meshStandardMaterial color={C.shellDim} roughness={0.38} metalness={0.1} />
      </RoundedBox>
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[2.9, 0.03, 1.9]} />
        <meshStandardMaterial color={C.orange} roughness={0.6} />
      </mesh>

      {/* PCB with procedural traces */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[2.6, 0.06, 1.6]} />
        <meshStandardMaterial map={pcbTex} roughness={0.55} metalness={0.15} />
      </mesh>
      {[[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]].map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x, 0.38, z]}>
            <cylinderGeometry args={[0.05, 0.05, 0.1, 6]} />
            <meshStandardMaterial color={C.brass} metalness={0.9} roughness={0.3} />
          </mesh>
          <Screw position={[x, 0.44, z]} r={0.032} />
        </group>
      ))}

      {/* ESP32 module: shield + pins + USB-C + antenna */}
      <mesh position={[-0.75, 0.42, -0.2]} castShadow>
        <boxGeometry args={[0.8, 0.12, 0.55]} />
        <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.28} />
      </mesh>
      {[-0.5, -0.44, -0.38, -0.32, -0.26, -0.2].map((z, i) =>
        [-1.17, -0.33].map((x) => (
          <mesh key={`${i}-${x}`} position={[x, 0.38, z]}>
            <boxGeometry args={[0.05, 0.08, 0.05]} />
            <meshStandardMaterial color={C.ink} roughness={0.6} />
          </mesh>
        ))
      )}
      <mesh position={[-0.75, 0.4, 0.14]} castShadow>
        <boxGeometry args={[0.24, 0.09, 0.12]} />
        <meshStandardMaterial color="#8f99b3" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[-1.0, 0.4, 0.16]}>
        <boxGeometry args={[0.1, 0.04, 0.02]} />
        <meshStandardMaterial color={C.ink} roughness={0.6} />
      </mesh>
      <mesh position={[-0.5, 0.49, -0.35]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial ref={espLed} color={C.blue} emissive={C.blue} emissiveIntensity={2} />
      </mesh>

      {/* relays on sockets */}
      {[0.45, 1.0].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.39, -0.25]} castShadow>
            <boxGeometry args={[0.5, 0.1, 0.55]} />
            <meshStandardMaterial color={C.ink} roughness={0.55} />
          </mesh>
          <mesh position={[x, 0.62, -0.25]} castShadow>
            <boxGeometry args={[0.44, 0.38, 0.5]} />
            <meshStandardMaterial color={C.blue} roughness={0.38} metalness={0.1} />
          </mesh>
          <mesh position={[x, 0.83, -0.25]}>
            <boxGeometry args={[0.12, 0.05, 0.12]} />
            <meshStandardMaterial color={C.orange} roughness={0.4} />
          </mesh>
          <mesh position={[x - 0.14, 0.72, 0.005]}>
            <boxGeometry args={[0.16, 0.1, 0.01]} />
            <meshStandardMaterial color="#f4f6fc" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[1.0, 0.62, 0.01]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshStandardMaterial ref={relayLed} color={C.green} emissive={C.green} emissiveIntensity={2} />
      </mesh>

      {/* chips with pin-1 markers */}
      {[-0.9, -0.4].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.39, 0.45]}>
            <boxGeometry args={[0.3, 0.07, 0.3]} />
            <meshStandardMaterial color={C.dark} roughness={0.5} />
          </mesh>
          <mesh position={[x - 0.1, 0.43, 0.35]}>
            <cylinderGeometry args={[0.025, 0.025, 0.01, 12]} />
            <meshStandardMaterial color="#e8ecf6" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* crystal + buzzer + caps + resistors */}
      <mesh position={[0.1, 0.39, 0.45]}>
        <boxGeometry args={[0.2, 0.06, 0.12]} />
        <meshStandardMaterial color={C.metal} metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[-1.05, 0.4, 0.42]}>
        <cylinderGeometry args={[0.11, 0.11, 0.08, 24]} />
        <meshStandardMaterial color={C.ink} roughness={0.5} />
      </mesh>
      <mesh position={[-1.05, 0.445, 0.42]}>
        <cylinderGeometry args={[0.035, 0.035, 0.012, 12]} />
        <meshStandardMaterial color="#000" roughness={0.9} />
      </mesh>
      {[[-0.15, C.blue, 0.09], [0.1, C.ink, 0.07], [0.3, C.orange, 0.055]].map(([x, col, r], i) => (
        <group key={i}>
          <mesh position={[x as number, 0.46, -0.55]} castShadow>
            <cylinderGeometry args={[r as number, r as number, 0.2, 20]} />
            <meshStandardMaterial color={col as string} roughness={0.4} />
          </mesh>
          <mesh position={[x as number, 0.565, -0.55]}>
            <cylinderGeometry args={[(r as number) * 0.9, (r as number) * 0.9, 0.015, 20]} />
            <meshStandardMaterial color={C.metal} metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {[-0.5, -0.32, -0.14, 0.04].map((x, i) => (
        <mesh key={i} position={[x, 0.37, 0.05]}>
          <boxGeometry args={[0.12, 0.045, 0.06]} />
          <meshStandardMaterial color="#d9c9a3" roughness={0.6} />
        </mesh>
      ))}
      {/* heatsink + regulator */}
      <mesh position={[0.62, 0.38, -0.62]}>
        <boxGeometry args={[0.4, 0.05, 0.36]} />
        <meshStandardMaterial color={C.steel} metalness={0.85} roughness={0.3} />
      </mesh>
      {[-0.12, -0.06, 0, 0.06, 0.12].map((dx, i) => (
        <mesh key={i} position={[0.62 + dx, 0.46, -0.62]}>
          <boxGeometry args={[0.03, 0.16, 0.34]} />
          <meshStandardMaterial color={C.metal} metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      {/* terminal blocks + colored wiring */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 0.25 + i * 0.19;
        return (
          <group key={i}>
            <mesh position={[x, 0.44, 0.55]} castShadow>
              <boxGeometry args={[0.17, 0.2, 0.3]} />
              <meshStandardMaterial color="#2fb36b" roughness={0.5} />
            </mesh>
            <Screw position={[x, 0.55, 0.55]} r={0.028} />
            <Wire
              points={[[x, 0.42, 0.7], [x + 0.05, 0.3, 0.85], [x - 0.3 + i * 0.1, 0.12, 0.92]]}
              color={terminalColors[i]}
              radius={0.022}
            />
          </group>
        );
      })}
      {/* wire duct with slots */}
      <mesh position={[0.7, 0.05, 0.92]} castShadow>
        <boxGeometry args={[2.2, 0.22, 0.2]} />
        <meshStandardMaterial color={C.rubber} roughness={0.65} />
      </mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[-0.25 + i * 0.21, 0.05, 1.03]}>
          <boxGeometry args={[0.05, 0.14, 0.01]} />
          <meshStandardMaterial color="#4a5468" roughness={0.6} />
        </mesh>
      ))}

      {/* signal tower */}
      <mesh position={[-1.35, 0.5, -0.7]}>
        <cylinderGeometry args={[0.04, 0.05, 0.5, 12]} />
        <meshStandardMaterial color={C.steel} metalness={0.8} roughness={0.35} />
      </mesh>
      <group ref={tower} position={[-1.35, 0.85, -0.7]}>
        {[C.red, C.yellow, C.green].map((col, i) => (
          <mesh key={col} position={[0, i * 0.14, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.12, 20]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.3} transparent opacity={0.95} />
          </mesh>
        ))}
      </group>

      {/* cable glands + exiting cables */}
      {[-0.6, 0, 0.6].map((x, i) => (
        <group key={i}>
          <mesh position={[x, -0.1, 1.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.1, 6]} />
            <meshStandardMaterial color={C.rubber} roughness={0.6} />
          </mesh>
          <Wire points={[[x, -0.1, 1.08], [x * 1.2, -0.35, 1.3], [x * 1.3, -0.7, 1.2]]} color={["#0c0e16", C.blue, C.orange][i]} radius={0.035} />
        </group>
      ))}

      {/* floating see-through lid with screws + gasket */}
      <group ref={lid} position={[0, 1.6, 0]}>
        <RoundedBox args={[3, 0.22, 2]} radius={0.1}>
          <meshPhysicalMaterial color="#dce8ff" transparent opacity={0.32} roughness={0.08} transmission={0.35} thickness={0.4} />
        </RoundedBox>
        {[[-1.35, -0.85], [1.35, -0.85], [-1.35, 0.85], [1.35, 0.85]].map(([x, z], i) => (
          <Screw key={i} position={[x, 0.12, z]} r={0.04} />
        ))}
        <mesh position={[0, -0.12, 0]}>
          <boxGeometry args={[2.9, 0.025, 1.9]} />
          <meshStandardMaterial color={C.orange} transparent opacity={0.7} roughness={0.6} />
        </mesh>
      </group>

      {labels && (
        <>
          <Label position={[-1.6, 0.7, -0.7]}>ESP32 Wi-Fi brain</Label>
          <Label position={[1.35, 1.15, -0.9]}>Pump relays</Label>
          <Label position={[2.0, 0.35, 0.6]}>Terminals + wiring</Label>
          <Label position={[-1.9, 1.15, -0.5]}>Signal tower</Label>
        </>
      )}
    </group>
  );
}

export default function HardwareScene({ model, labels, animate }: { model: ModelId; labels: boolean; animate: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4.8, 2.8, 6.2], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
    >
      <StageRig floorY={model === "meter" ? -1.7 : -1.46} />

      {model === "arm" && <RobotArm animate={animate} labels={labels} />}
      {model === "meter" && <SmartMeter animate={animate} labels={labels} />}
      {model === "controller" && <Controller animate={animate} labels={labels} />}

      <OrbitControls
        target={[0, 0.2, 0]}
        enablePan={false}
        enableZoom={false}
        autoRotate={animate}
        autoRotateSpeed={0.8}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.05}
      />
    </Canvas>
  );
}
