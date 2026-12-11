"use client";

import { Canvas, type RootState } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

type BuildingSceneProps = {
  selectedFloor: number;
  mode: "day" | "dusk" | "night";
};

const floorCount = 16;
const floorHeight = 0.29;

function syncCanvasSize({ gl, setSize }: RootState) {
  const bounds = gl.domElement.parentElement?.getBoundingClientRect();
  if (bounds?.width && bounds.height) setSize(bounds.width, bounds.height, bounds.top, bounds.left);
}

function Tower({ selectedFloor, mode }: BuildingSceneProps) {
  const floors = useMemo(() => Array.from({ length: floorCount }, (_, index) => index + 1), []);
  const night = mode === "night";

  return (
    <group position={[0, -0.8, 0]}>
      <mesh position={[0, -0.13, 0]} receiveShadow>
        <cylinderGeometry args={[3.8, 4.1, 0.22, 8]} />
        <meshStandardMaterial color="#d9ddd5" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[2.75, 0.18, 2.45]} />
        <meshStandardMaterial color="#777e75" roughness={0.75} />
      </mesh>
      {floors.map((floor) => (
        <group key={floor} position={[0, floor * floorHeight, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.75, floorHeight - 0.018, 2.45]} />
            <meshStandardMaterial
              color={floor === selectedFloor ? "#b3cfae" : night ? "#9ba7a0" : "#d8ded7"}
              emissive={floor === selectedFloor ? "#578e61" : night ? "#cb9b63" : "#000000"}
              emissiveIntensity={floor === selectedFloor ? 0.65 : night ? 0.14 : 0}
              roughness={0.34}
              metalness={0.12}
            />
          </mesh>
          {[0, 1, 2, 3].map((window) => (
            <mesh key={window} position={[-0.99 + window * 0.66, 0, 1.231]}>
              <boxGeometry args={[0.48, floorHeight * 0.67, 0.018]} />
              <meshStandardMaterial
                color={night ? "#d6ac77" : "#a9c5c6"}
                emissive={night ? "#e4ad65" : "#5d7d79"}
                emissiveIntensity={night ? 0.7 : 0.12}
                metalness={0.24}
                roughness={0.18}
              />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, floorCount * floorHeight + 0.11, 0]} castShadow>
        <boxGeometry args={[2.92, 0.13, 2.62]} />
        <meshStandardMaterial color="#69796b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.22, 0.24, 0.22]} />
        <meshStandardMaterial color="#becbb9" />
      </mesh>
      {[[-2.2, 0, 0.6], [2.4, 0, 0.3], [-1.9, 0, -1.6], [1.8, 0, -1.7], [0.8, 0, 2.3]].map((position, index) => (
        <group key={index} position={position as [number, number, number]}>
          <mesh position={[0, 0.27, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.14, 0.55, 7]} />
            <meshStandardMaterial color="#6e5948" />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <icosahedronGeometry args={[0.4, 1]} />
            <meshStandardMaterial color={index % 2 ? "#708773" : "#8c9b82"} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function BuildingScene({ selectedFloor, mode }: BuildingSceneProps) {
  return (
    <Canvas shadows dpr={[1, 1.6]} style={{ width: "100%", height: "100%" }} onCreated={syncCanvasSize} camera={{ position: [8.4, 6.4, 10.5], fov: 34 }}>
      <color attach="background" args={[mode === "night" ? "#172523" : mode === "dusk" ? "#d8cfc0" : "#dce8e7"]} />
      <ambientLight intensity={mode === "night" ? 0.75 : 1.35} />
      <directionalLight position={[6, 9, 5]} intensity={mode === "night" ? 2 : 3.2} castShadow />
      <Tower selectedFloor={selectedFloor} mode={mode} />
      <OrbitControls enablePan={false} minDistance={7} maxDistance={18} minPolarAngle={0.25} maxPolarAngle={1.42} />
    </Canvas>
  );
}

type RoomSceneProps = { room: "living" | "bedroom" };

function Room({ room }: RoomSceneProps) {
  const isLiving = room === "living";
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d0c3", roughness: 0.92, side: THREE.DoubleSide }), []);
  return (
    <group>
      <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} /><meshStandardMaterial color="#a5896d" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.4, -3]} material={wall}><planeGeometry args={[10, 6]} /></mesh>
      <mesh position={[-5, 1.4, 0]} rotation={[0, Math.PI / 2, 0]} material={wall}><planeGeometry args={[6, 10]} /></mesh>
      <mesh position={[5, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]} material={wall}><planeGeometry args={[6, 10]} /></mesh>
      <mesh position={[0, 1.4, -2.96]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[4.2, 4.8]} />
        <meshStandardMaterial color="#81999a" roughness={0.25} metalness={0.1} />
      </mesh>
      <mesh position={[0, 1.5, -2.94]}>
        <planeGeometry args={[3.6, 4.2]} />
        <meshBasicMaterial color="#b9ced0" />
      </mesh>
      {isLiving ? (
        <>
          <mesh position={[-1.3, -0.78, -0.8]} castShadow><boxGeometry args={[2.5, 0.8, 1]} /><meshStandardMaterial color="#65796d" roughness={0.84} /></mesh>
          <mesh position={[1.3, -1.03, -1]} castShadow><boxGeometry args={[1.25, 0.18, 0.8]} /><meshStandardMaterial color="#796653" /></mesh>
          <mesh position={[2.2, -0.55, -2.35]} castShadow><boxGeometry args={[0.1, 1.8, 0.1]} /><meshStandardMaterial color="#b69363" /></mesh>
          <mesh position={[2.2, 0.45, -2.35]}><sphereGeometry args={[0.35, 18, 14]} /><meshStandardMaterial color="#dfb875" emissive="#c98d42" emissiveIntensity={0.35} /></mesh>
          <mesh position={[-3.4, -0.4, -2.1]}><boxGeometry args={[0.65, 2.2, 0.1]} /><meshStandardMaterial color="#8d9b8a" /></mesh>
        </>
      ) : (
        <>
          <mesh position={[0, -0.9, -0.7]} castShadow><boxGeometry args={[3.2, 0.55, 2.5]} /><meshStandardMaterial color="#b6a48c" roughness={0.9} /></mesh>
          <mesh position={[0, -0.51, -0.7]}><boxGeometry args={[3.05, 0.22, 2.3]} /><meshStandardMaterial color="#f0e9dd" /></mesh>
          {[-0.85, 0.15, 1.15].map((x) => <mesh key={x} position={[x, -0.36, -1.5]}><boxGeometry args={[0.78, 0.4, 0.08]} /><meshStandardMaterial color="#c7b9a5" /></mesh>)}
          <mesh position={[3.5, -0.45, -2.35]}><boxGeometry args={[0.7, 2.2, 0.12]} /><meshStandardMaterial color="#79907e" /></mesh>
          <mesh position={[-3.2, -0.7, -2.4]}><boxGeometry args={[1.4, 1.1, 0.6]} /><meshStandardMaterial color="#806950" /></mesh>
        </>
      )}
      <mesh position={[0, 4.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} /><meshStandardMaterial color="#eee9df" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function RoomScene({ room }: RoomSceneProps) {
  return (
    <Canvas style={{ width: "100%", height: "100%" }} onCreated={syncCanvasSize} camera={{ position: [0, 0.85, 3.8], fov: 76 }}>
      <color attach="background" args={["#d9d4ca"]} />
      <ambientLight intensity={1.6} />
      <directionalLight position={[2, 4, 2]} intensity={2.2} />
      <Room room={room} />
      <OrbitControls target={[0, -0.25, 0]} enablePan={false} enableZoom={false} minPolarAngle={0.35} maxPolarAngle={2.45} rotateSpeed={-0.45} />
    </Canvas>
  );
}