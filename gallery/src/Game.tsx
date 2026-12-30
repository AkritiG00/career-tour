import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COUNT } from './data';
import { calm, MOUND_H, STAR_R, STEP, useRig } from './rig';
import { CAST, CELL, character, prop, PROP_COUNT, star, type Who } from './voxel';

const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

type Mood = { speed: number; air: boolean; look: number; wave: boolean };

/** A jointed pixel character. `mood` is read every frame. */
function Toon({ who, mood }: { who: Who; mood: RefObject<Mood> }) {
  const parts = useMemo(() => character(who), [who]);
  const g = { all: useRef<THREE.Group>(null), head: useRef<THREE.Mesh>(null), armL: useRef<THREE.Mesh>(null), armR: useRef<THREE.Mesh>(null), legL: useRef<THREE.Mesh>(null), legR: useRef<THREE.Mesh>(null), tail: useRef<THREE.Mesh>(null) };
  const t = useRef({ phase: Math.random() * 6, swing: 0, wave: 0 });
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05), m = mood.current, s = t.current, now = calm ? 0 : clock.elapsedTime;
    s.phase += dt * (3 + m.speed * 1.9);
    s.swing += (Math.min(1, m.speed / 4) - s.swing) * ease(10, dt);
    s.wave += ((m.wave ? 1 : 0) - s.wave) * ease(8, dt);
    const w = Math.sin(s.phase * 1.35) * s.swing;
    const breath = Math.sin(now * 2.2 + s.phase * 0) * (1 - s.swing);
    g.all.current!.position.y = Math.abs(Math.cos(s.phase * 1.35)) * s.swing * 0.09;
    g.all.current!.scale.set(1 - breath * 0.008, 1 + breath * 0.016, 1 - breath * 0.008);
    g.all.current!.rotation.z = w * 0.05;
    const air = m.air ? 1 : 0;
    g.legL.current!.rotation.x = m.air ? 0.7 : w * 0.85;
    g.legR.current!.rotation.x = m.air ? -0.5 : -w * 0.85;
    g.armL.current!.rotation.set(-w * 0.8 * (1 - s.wave), 0, -0.14 - air * 1.6 - breath * 0.03 - s.wave * (2.3 + Math.sin(now * 9) * 0.3)); // waves with the empty hand
    g.armR.current!.rotation.set(w * 0.8, 0, 0.14 + air * 1.6 + breath * 0.03);
    const h = g.head.current!;
    h.rotation.y += (m.look - h.rotation.y) * ease(7, dt);
    h.rotation.z = Math.sin(now * 1.1) * 0.03;
    if (g.tail.current) g.tail.current.rotation.y = Math.sin(now * 3) * 0.35;
  });
  const at = (x: number, y: number, z = 0): [number, number, number] => [x * CELL, y * CELL, z * CELL];
  return (
    <group ref={g.all}>
      <mesh ref={g.legL} geometry={parts.leg} material={mat} position={at(-2.7, 7)} castShadow />
      <mesh ref={g.legR} geometry={parts.leg} material={mat} position={at(2.7, 7)} castShadow />
      <mesh geometry={parts.body} material={mat} position={at(0, 12)} castShadow />
      <mesh ref={g.armL} geometry={parts.armL} material={mat} position={at(-7, 16.5)} castShadow />
      <mesh ref={g.armR} geometry={parts.armR} material={mat} position={at(7, 16.5)} castShadow />
      <mesh ref={g.head} geometry={parts.head} material={mat} position={at(0, 24)} castShadow />
      {parts.tail && <mesh ref={g.tail} geometry={parts.tail} material={mat} position={at(0, 9, 3)} castShadow />}
    </group>
  );
}

/** Character select: everyone stands in a ring on the rock, and the chosen one comes to the front. */
export function Carousel({ who }: { who: Who }) {
  const ring = useRef<THREE.Group>(null);
  const spin = useRef(CAST.findIndex((c) => c.id === who));
  const index = CAST.findIndex((c) => c.id === who);
  const n = CAST.length;
  useFrame((_, delta) => {
    const s = spin.current, d = ((((index - s) % n) + n * 1.5) % n) - n / 2;
    spin.current += d * (calm ? 1 : ease(7, Math.min(delta, 0.05)));
    ring.current!.children.forEach((c, i) => {
      const a = ((i - spin.current) / n) * Math.PI * 2, front = (Math.cos(a) + 1) / 2;
      c.position.set(Math.sin(a) * 1.55, 0, Math.cos(a) * 1.35);
      c.rotation.y = Math.PI + a * 0.25;
      c.scale.setScalar(0.72 + 0.62 * front ** 3);
    });
  });
  return <group ref={ring} position-y={MOUND_H - 0.03}>{CAST.map((c) => <group key={c.id}><Waiting who={c.id} chosen={c.id === who} /></group>)}</group>;
}
function Waiting({ who, chosen }: { who: Who; chosen: boolean }) {
  const mood = useRef<Mood>({ speed: 0, air: false, look: 0, wave: false });
  const hop = useRef<THREE.Group>(null);
  const t = useRef(9);
  useEffect(() => { mood.current.wave = chosen; if (chosen) t.current = 0; }, [chosen]);
  useFrame((_, delta) => { t.current += delta; const k = t.current / 0.45; hop.current!.position.y = !calm && k < 1 ? Math.sin(k * Math.PI) * 0.35 : 0; mood.current.air = !calm && k < 0.9; });
  return <group ref={hop}><Toon who={who} mood={mood} /></group>;
}

const place = (g: THREE.Object3D, a: number, r: number, y: number) => g.position.set(Math.sin(a * STEP) * r, y, -Math.cos(a * STEP) * r);

/** The player, plus a friend who tags along: Akriti, or the cat if you are playing as Akriti. */
export function Party({ who }: { who: Who }) {
  const rig = useRig();
  const me = useRef<THREE.Group>(null), pal = useRef<THREE.Group>(null);
  const mine = useRef<Mood>({ speed: 0, air: false, look: 0, wave: false });
  const theirs = useRef<Mood>({ speed: 0, air: false, look: 0, wave: true });
  const f = useRef({ a: 0.42, r: 7.2, yaw: 0, side: 1, hop: 0, t: 0 });
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05), p = rig.player, k = f.current;
    k.t += dt;
    place(me.current!, p.a, p.r, p.y);
    me.current!.rotation.y = -p.a * STEP - p.turn;
    const speed = Math.hypot(p.va, p.vr);
    // Turn the head to whichever panel is in focus
    const stop = rig.focus.to ? rig.turn.to : Math.round(p.a);
    const want = (stop - p.a) * STEP - p.turn;
    Object.assign(mine.current, { speed, air: p.y > 0.05, look: speed > 0.5 ? 0 : THREE.MathUtils.clamp(Math.atan2(Math.sin(want), Math.cos(want)), -1, 1) });

    if (Math.abs(p.va) > 1.5) k.side = -Math.sign(p.va);
    const ta = p.a + (k.side * 1.75) / (p.r * STEP), tr = Math.max(3.8, p.r - 0.5);
    const oa = k.a, or = k.r;
    k.a += (ta - k.a) * ease(3.6, dt);
    k.r += (tr - k.r) * ease(3.6, dt);
    const va = ((k.a - oa) * STEP * k.r) / Math.max(dt, 0.001), vr = (k.r - or) / Math.max(dt, 0.001), v = Math.hypot(va, vr);
    const face = v > 0.7 ? -k.a * STEP - Math.atan2(va, vr) : k.t < 3 ? -k.a * STEP + Math.PI : -(k.a + (stop - k.a) * 0.5) * STEP;
    k.yaw += Math.atan2(Math.sin(face - k.yaw), Math.cos(face - k.yaw)) * ease(8, dt);
    if (p.y > 0.9 && k.hop === 0) k.hop = 0.001; // copies your jump, a beat late
    if (k.hop) { k.hop += dt; if (k.hop > 0.5) k.hop = 0; }
    const y = k.hop ? Math.sin((k.hop / 0.5) * Math.PI) * 0.8 : 0;
    place(pal.current!, k.a, k.r, y);
    pal.current!.rotation.y = k.yaw;
    Object.assign(theirs.current, { speed: v, air: y > 0.05, look: 0, wave: k.t < 3 });
  });
  return (
    <>
      <group ref={me} scale={1.5}><Toon who={who} mood={mine} /></group>
      <group ref={pal} scale={who === 'akriti' ? 1.15 : 1.4}><Toon who={who === 'akriti' ? 'cat' : 'akriti'} mood={theirs} /></group>
    </>
  );
}

/** One little scene beside each panel. */
export function Props() {
  const shapes = useMemo(() => Array.from({ length: PROP_COUNT }, (_, i) => prop(i)), []);
  useEffect(() => () => shapes.forEach((s) => s.dispose()), [shapes]);
  return <>{shapes.map((g, i) => <group key={i} rotation-y={-(i + 0.4) * STEP}><mesh geometry={g} material={mat} position={[0, 0, -10.9]} castShadow receiveShadow /></group>)}</>;
}

export function Stars({ found }: { found: Set<number> }) {
  const shape = useMemo(star, []);
  const list = useRef<THREE.Group>(null);
  const discs = useRef<THREE.InstancedMesh>(null);
  const rig = useRig();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < COUNT; i++) { place(o, i, STAR_R, 0.03); o.rotation.set(-Math.PI / 2, 0, 0); o.updateMatrix(); discs.current!.setMatrixAt(i, o.matrix); }
    discs.current!.instanceMatrix.needsUpdate = true;
  }, []);
  useLayoutEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < COUNT; i++) discs.current!.setColorAt(i, c.set(found.has(i) ? '#ffc53d' : '#ffffff'));
    discs.current!.instanceColor!.needsUpdate = true;
  }, [found]);
  useFrame(({ clock }, delta) => {
    const t = calm ? 0 : clock.elapsedTime, dt = Math.min(delta, 0.05), show = THREE.MathUtils.clamp(rig.stage.x, 0, 1);
    list.current!.children.forEach((s, i) => {
      const got = found.has(i);
      if (got && s.scale.x < 0.02) { s.visible = false; return; }
      s.position.y = got ? s.position.y + dt * 5 : 1.1 + Math.sin(t * 2.2 + i) * 0.14;
      s.rotation.y += dt * (got ? 16 : 1.6);
      s.scale.setScalar(got ? Math.max(0, s.scale.x - dt * 2.2) : show);
    });
  });
  return (
    <>
      <instancedMesh ref={discs} args={[undefined, undefined, COUNT]} raycast={() => null}>
        <ringGeometry args={[0.62, 0.8, 32]} /><meshBasicMaterial transparent opacity={0.85} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <group ref={list}>{Array.from({ length: COUNT }, (_, i) => <mesh key={i} geometry={shape} material={mat} castShadow position={[Math.sin(i * STEP) * STAR_R, 1.1, -Math.cos(i * STEP) * STAR_R]} />)}</group>
    </>
  );
}

/** All fifteen stars found. */
export function Confetti() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const rig = useRig();
  const bits = useMemo(() => {
    const a = rig.player.a * STEP, x = Math.sin(a) * rig.player.r, z = -Math.cos(a) * rig.player.r;
    return Array.from({ length: 160 }, (_, i) => ({ p: new THREE.Vector3(x, 2, z), v: new THREE.Vector3((Math.random() - 0.5) * 7, 6 + Math.random() * 7, (Math.random() - 0.5) * 7), r: Math.random() * 6, c: ['#ffc53d', '#e0326e', '#12909c', '#ffffff', '#3b6fd1'][i % 5] }));
  }, [rig]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => { bits.forEach((b, i) => mesh.current!.setColorAt(i, new THREE.Color(b.c))); mesh.current!.frustumCulled = false; }, [bits]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    bits.forEach((b, i) => {
      if (b.p.y > 0.05) { b.v.y -= 9 * dt; b.v.multiplyScalar(1 - 0.8 * dt); b.p.addScaledVector(b.v, dt); b.r += dt * 6; } else b.p.y = 0.05;
      o.position.copy(b.p); o.rotation.set(b.r, b.r * 0.7, 0); o.scale.setScalar(0.11); o.updateMatrix();
      mesh.current!.setMatrixAt(i, o.matrix);
    });
    mesh.current!.instanceMatrix.needsUpdate = true;
  });
  if (calm) return null;
  return <instancedMesh ref={mesh} args={[undefined, undefined, bits.length]} raycast={() => null}><boxGeometry args={[1, 1, 0.3]} /><meshStandardMaterial roughness={0.8} /></instancedMesh>;
}
