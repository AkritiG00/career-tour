import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { calm, MOUND_H, PANEL_R, STEP, tierY, useRig } from './rig';

const C = { skin: '#b9744c', hair: '#2a1a1e', jacket: '#0f8a97', jacketDark: '#0b6a75', kurta: '#e0326e', trousers: '#23305c', shoe: '#ffffff', flag: '#ffc53d', pole: '#7a4a2c' };

function Limb({ from, to, r, color }: { from: [number, number, number]; to: [number, number, number]; r: number; color: string }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a);
    return { pos: a.clone().add(b).multiplyScalar(0.5), len: d.length(), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [from, to]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <capsuleGeometry args={[r, len, 4, 10]} />
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  );
}

const P: Record<string, [number, number, number]> = {
  hipL: [-0.11, 0.78, 0], kneeL: [-0.13, 0.42, -0.03], footL: [-0.14, 0.09, 0.02],
  hipR: [0.11, 0.78, 0], kneeR: [0.14, 0.42, -0.01], footR: [0.17, 0.09, -0.04],
  shL: [-0.25, 1.24, 0], elL: [-0.42, 1.04, -0.06], haL: [-0.5, 1.22, -0.22],
  shR: [0.25, 1.24, 0], elR: [0.37, 0.98, 0.02], haR: [0.36, 0.76, -0.1],
  poleA: [-0.5, 0.95, -0.22], poleB: [-0.53, 2.15, -0.24],
};

/** The on-screen guide: breathes, and turns body then head towards the focused (or hovered) panel. */
export function Guide() {
  const rig = useRig();
  const root = useRef<THREE.Group>(null);
  const chest = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const flag = useRef<THREE.Mesh>(null);
  const yaw = useRef({ body: Math.PI * 0.86, head: 0, pitch: 0 });

  const flagShape = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.62, 0.36, 8, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 - 0.85 * (0.5 - p.getX(i) / 0.62)));
    return g.translate(-0.31, 0, 0);
  }, []);
  const rest = useMemo(() => Float32Array.from(flagShape.attributes.position.array), [flagShape]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = calm ? 0 : clock.elapsedTime;
    const y = yaw.current;
    // Which panel to look at, as the nearest turn to where the body already is
    const at = rig.turn.x;
    let target = Math.round(rig.turn.to);
    if (rig.hover !== null && rig.focus.to === 0) target += ((rig.hover - target + 7) % 15 + 15) % 15 - 7;
    const wanted = -target * STEP;
    const greet = rig.moved ? 0 : Math.PI * 0.86; // faces the visitor until the first step
    y.body += (-at * STEP + greet + (wanted + at * STEP) * 0.55 - y.body) * (1 - Math.exp(-4.5 * dt));
    const lead = THREE.MathUtils.clamp(wanted + greet - y.body, -0.9, 0.9);
    y.head += ((rig.moved ? lead : 0) - y.head) * (1 - Math.exp(-7 * dt));
    const lift = rig.moved ? Math.atan2(tierY(target) - (MOUND_H + 1.6), PANEL_R) : 0.05;
    y.pitch += (lift - y.pitch) * (1 - Math.exp(-6 * dt));

    root.current!.rotation.y = y.body;
    head.current!.rotation.set(y.pitch, y.head, Math.sin(t * 0.7) * 0.02);
    const breath = Math.sin(t * 1.9);
    chest.current!.scale.set(1 + breath * 0.012, 1 + breath * 0.014, 1 + breath * 0.03);
    chest.current!.rotation.z = Math.sin(t * 0.8) * 0.012;

    const p = flagShape.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(t * 4 + rest[i * 3] * 8) * 0.06 * -rest[i * 3] * 1.8);
    p.needsUpdate = true;
  });

  return (
    <group position={[0, MOUND_H - 0.04, 0]} scale={1.08}>
      <group ref={root}>
        <Limb from={P.hipL} to={P.kneeL} r={0.095} color={C.trousers} />
        <Limb from={P.kneeL} to={P.footL} r={0.075} color={C.trousers} />
        <Limb from={P.hipR} to={P.kneeR} r={0.095} color={C.trousers} />
        <Limb from={P.kneeR} to={P.footR} r={0.075} color={C.trousers} />
        {[P.footL, P.footR].map((f, i) => (
          <mesh key={i} position={[f[0], 0.06, f[2] - 0.06]} rotation-x={Math.PI / 2} castShadow>
            <capsuleGeometry args={[0.075, 0.15, 4, 8]} />
            <meshStandardMaterial color={C.shoe} roughness={0.6} />
          </mesh>
        ))}
        <group ref={chest}>
          <mesh position={[0, 0.86, 0]} scale={[1, 1, 0.72]} castShadow>
            <cylinderGeometry args={[0.2, 0.29, 0.42, 14]} />
            <meshStandardMaterial color={C.kurta} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.665, 0]} scale={[1, 1, 0.72]}>
            <cylinderGeometry args={[0.293, 0.297, 0.035, 14]} />
            <meshStandardMaterial color={C.flag} roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.1, 0]} scale={[1, 1, 0.68]} castShadow>
            <capsuleGeometry args={[0.235, 0.2, 6, 16]} />
            <meshStandardMaterial color={C.jacket} roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.08, -0.135]} scale={[1, 1, 0.3]}>
            <capsuleGeometry args={[0.09, 0.26, 4, 10]} />
            <meshStandardMaterial color={C.kurta} roughness={0.8} />
          </mesh>
          <Limb from={P.shL} to={P.elL} r={0.075} color={C.jacketDark} />
          <Limb from={P.elL} to={P.haL} r={0.065} color={C.jacketDark} />
          <Limb from={P.shR} to={P.elR} r={0.075} color={C.jacketDark} />
          <Limb from={P.elR} to={P.haR} r={0.065} color={C.jacketDark} />
          {[P.haL, P.haR].map((h, i) => (
            <mesh key={i} position={h} castShadow><sphereGeometry args={[0.075, 12, 10]} /><meshStandardMaterial color={C.skin} roughness={0.7} /></mesh>
          ))}
          <Limb from={P.poleA} to={P.poleB} r={0.018} color={C.pole} />
          <mesh ref={flag} geometry={flagShape} position={[-0.53, 1.98, -0.24]} castShadow>
            <meshStandardMaterial color={C.flag} roughness={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.38, 0]}><cylinderGeometry args={[0.075, 0.085, 0.14, 12]} /><meshStandardMaterial color={C.skin} roughness={0.7} /></mesh>
          <group ref={head} position={[0, 1.58, 0]}>
            <mesh scale={[1, 1.1, 1]} castShadow><sphereGeometry args={[0.21, 24, 18]} /><meshStandardMaterial color={C.skin} roughness={0.7} /></mesh>
            <mesh position={[0, 0.045, 0.045]} scale={[1.12, 1.12, 1.05]} castShadow><sphereGeometry args={[0.215, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshStandardMaterial color={C.hair} roughness={0.55} /></mesh>
            <mesh position={[0, -0.075, 0.085]} scale={[1.19, 1.5, 0.98]} castShadow><sphereGeometry args={[0.2, 24, 18]} /><meshStandardMaterial color={C.hair} roughness={0.55} /></mesh>
            <mesh position={[0, -0.03, -0.215]}><sphereGeometry args={[0.028, 8, 8]} /><meshStandardMaterial color="#a7633f" /></mesh>
            {[-0.075, 0.075].map((x) => <mesh key={x} position={[x, 0.01, -0.197]} scale={[1, 1.35, 0.5]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color="#1b0d0a" roughness={0.3} /></mesh>)}
            <mesh position={[0, -0.085, -0.188]} rotation={[0.25, 0, Math.PI]}><torusGeometry args={[0.045, 0.01, 6, 14, Math.PI]} /><meshStandardMaterial color="#7c1f33" /></mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
