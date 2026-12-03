import React, { useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const BUILDINGS = [
  [-3.1, -1.1, 0.72, 1.65, 0.72, "#168b91"],
  [-2.15, -0.15, 0.78, 2.45, 0.78, "#246e9c"],
  [-1.12, -1.05, 0.92, 1.2, 0.92, "#147e78"],
  [0, -0.2, 1.0, 3.05, 0.95, "#246f91"],
  [1.18, -1.0, 0.78, 1.75, 0.78, "#168b91"],
  [2.18, -0.05, 0.85, 2.55, 0.85, "#286d9b"],
  [3.15, -1.05, 0.72, 1.35, 0.72, "#147e78"],
  [-2.55, 1.35, 0.7, 1.05, 0.7, "#286d9b"],
  [-0.95, 1.45, 0.72, 1.55, 0.72, "#168b91"],
  [1.0, 1.4, 0.8, 1.25, 0.8, "#147e78"],
  [2.7, 1.35, 0.65, 1.0, 0.65, "#286d9b"]
];

function Building({ item, index }) {
  const [x, z, w, h, d, color] = item;
  const windows = useMemo(() => {
    const result = [];
    const cols = Math.max(2, Math.floor(w * 3));
    const rows = Math.max(2, Math.floor(h * 2.4));
    for (let y = 0; y < rows; y++) {
      for (let c = 0; c < cols; c++) {
        result.push([((c + 1) / (cols + 1) - .5) * w, .22 + y * .32, d / 2 + .012]);
      }
    }
    return result;
  }, [w, h, d]);

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} metalness={.35} roughness={.32} />
      </mesh>
      {windows.map((p, i) => (
        <mesh key={i} position={[p[0], p[1], p[2]]}>
          <boxGeometry args={[.105, .13, .018]} />
          <meshBasicMaterial color={i % 4 === 0 ? "#b9fff0" : "#62d9df"} />
        </mesh>
      ))}
      <mesh position={[0, h + .035, 0]}>
        <boxGeometry args={[w * .72, .07, d * .72]} />
        <meshStandardMaterial color="#8ce9d5" emissive="#2ecbb9" emissiveIntensity={.55} />
      </mesh>
      <mesh position={[0, .055, 0]}>
        <boxGeometry args={[w + .12, .11, d + .12]} />
        <meshStandardMaterial color="#143b4a" />
      </mesh>
    </group>
  );
}

function Turbine({ position, phase }) {
  const rotor = useRef();
  useFrame((state) => {
    if (rotor.current) rotor.current.rotation.z = state.clock.elapsedTime * 1.5 + phase;
  });
  return (
    <group position={position}>
      <mesh position={[0, .85, 0]}>
        <cylinderGeometry args={[.035, .05, 1.7, 8]} />
        <meshStandardMaterial color="#d4f5ef" metalness={.6} />
      </mesh>
      <group ref={rotor} position={[0, 1.65, 0]}>
        <mesh>
          <sphereGeometry args={[.09, 12, 12]} />
          <meshStandardMaterial color="#baffef" emissive="#4ce5cf" emissiveIntensity={1} />
        </mesh>
        {[0, 2.094, 4.188].map((angle) => (
          <group key={angle} rotation={[0, 0, angle]}>
            <mesh position={[0, .47, 0]}>
              <boxGeometry args={[.07, .9, .045]} />
              <meshStandardMaterial color="#d9fff6" metalness={.35} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function SolarArray({ position }) {
  return (
    <group position={position} rotation={[-.18, .2, 0]}>
      {[0, 1, 2].map((n) => (
        <mesh key={n} position={[n * .42 - .42, .34, 0]} rotation={[-.28, 0, 0]}>
          <boxGeometry args={[.38, .045, .62]} />
          <meshStandardMaterial color="#176b9b" metalness={.7} roughness={.2} emissive="#087caa" emissiveIntensity={.35} />
        </mesh>
      ))}
      <mesh position={[0, .13, 0]}>
        <boxGeometry args={[1.3, .12, .8]} />
        <meshStandardMaterial color="#476b65" />
      </mesh>
    </group>
  );
}

function EnergyStream({ points, speed = 1 }) {
  const ref = useRef();
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), [points]);
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 80, .018, 6, false), [curve]);
  useFrame((state) => {
    if (ref.current) ref.current.material.opacity = .42 + Math.sin(state.clock.elapsedTime * speed * 2) * .22;
  });
  return <mesh ref={ref} geometry={geometry}>
    <meshBasicMaterial color="#6fffea" transparent opacity={.55} />
  </mesh>;
}

function CityScene() {
  const city = useRef();
  const sun = useRef();
  useFrame((state, delta) => {
    if (city.current) city.current.rotation.y += delta * .075;
    if (sun.current) sun.current.position.y = 5.2 + Math.sin(state.clock.elapsedTime * .8) * .18;
  });

  return (
    <>
      <color attach="background" args={["#071724"]} />
      <fog attach="fog" args={["#071724", 10, 23]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[5, 9, 6]} intensity={2.2} color="#c6fff0" />
      <pointLight position={[-4, 4, -2]} intensity={28} color="#1ad9d0" distance={12} />
      <pointLight position={[4, 3, 3]} intensity={18} color="#54aaff" distance={10} />
      <mesh ref={sun} position={[0, 5.2, -3.8]}>
        <sphereGeometry args={[.38, 24, 24]} />
        <meshBasicMaterial color="#b8ffe8" />
      </mesh>
      <group ref={city} position={[0, -.45, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.12, 0]} receiveShadow>
          <planeGeometry args={[11, 7]} />
          <meshStandardMaterial color="#123d49" roughness={.82} />
        </mesh>
        <mesh position={[0, -.045, 0]}>
          <boxGeometry args={[11.3, .18, 7.3]} />
          <meshStandardMaterial color="#0b2836" metalness={.2} />
        </mesh>
        {[-2.2, 0, 2.2].map((z) => (
          <mesh key={z} position={[0, .012, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[10.8, .48]} />
            <meshStandardMaterial color="#425d69" roughness={.9} />
          </mesh>
        ))}
        {BUILDINGS.map((item, i) => <Building key={i} item={item} index={i} />)}
        <Turbine position={[-4.25, 0, 1.8]} phase={0} />
        <Turbine position={[4.25, 0, 1.6]} phase={1.4} />
        <SolarArray position={[-3.5, 0, -2.35]} />
        <SolarArray position={[3.35, 0, -2.35]} />
        {[-3.8, 3.8].map((x) => (
          <group key={x} position={[x, 0, -1.2]}>
            <mesh position={[0, .35, 0]}>
              <cylinderGeometry args={[.08, .13, .7, 8]} />
              <meshStandardMaterial color="#75563c" />
            </mesh>
            <mesh position={[0, .9, 0]}>
              <icosahedronGeometry args={[.48, 1]} />
              <meshStandardMaterial color="#38a878" roughness={.9} />
            </mesh>
          </group>
        ))}
        <EnergyStream points={[[-4.5, .25, -2.9], [-2.3, .38, -1.8], [0, .42, -2.5], [2.2, .38, -1.6], [4.5, .25, -2.7]]} speed={1.1} />
        <EnergyStream points={[[-4.4, .3, 2.65], [-2, .42, 2.1], [.2, .45, 2.7], [2.2, .4, 2], [4.4, .3, 2.55]]} speed={.8} />
      </group>
    </>
  );
}

function City3D() {
  return (
    <div className="city3d-canvas">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [8.8, 6.3, 9.8], fov: 36 }}
        gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}
        onCreated={({ gl }) => { gl.setClearColor("#071724", 1); }}
      >
        <CityScene />
      </Canvas>
      <div className="city3d-caption"><span>●</span> ЭНЕРГОГРАД · 3D МОДЕЛЬ ГОРОДА</div>
    </div>
  );
}

const rootElement = document.getElementById("city3d-root");
if (rootElement) createRoot(rootElement).render(<City3D />);
