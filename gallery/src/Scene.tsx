import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { CHAPTERS, COUNT, mod, PANELS } from './data';
import { calm, MOUND_H, PANEL_ARC, PANEL_H, PANEL_R, R, STEP, step, tierY, useRig } from './rig';
import { Guide } from './Guide';

export type Textures = { panels: THREE.Texture[]; signs: THREE.Texture[]; shadow: THREE.Texture };

const COVE = 1.3; // radius of the curve where floor meets wall
const WALL_TOP = 26;
const SNAP_AFTER = 0.22; // seconds after the last scroll

/** A slice of cylinder seen from inside. Centred on -z, with the texture the right way round. */
function curved(radius: number, arc: number, height: number, segments = 28) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments, a = (u - 0.5) * arc, s = Math.sin(a), c = Math.cos(a);
    for (const v of [0, 1]) { pos.push(s * radius, (v - 0.5) * height, -c * radius); nor.push(-s, 0, c); uv.push(u, v); }
    if (i < segments) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Floor, curve and wall as one seamless shape. Light and ambient occlusion are baked into vertex colours. */
function Room() {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const rig = useRig();
  const geometry = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 14; i++) pts.push(new THREE.Vector2(0.001 + (R - COVE) * (i / 14), 0));
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); pts.push(new THREE.Vector2(R - COVE + Math.sin(a) * COVE, COVE - Math.cos(a) * COVE)); }
    for (let i = 1; i <= 16; i++) pts.push(new THREE.Vector2(R, COVE + (WALL_TOP - COVE) * (i / 16)));
    const g = new THREE.LatheGeometry(pts, 96);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    const wall = new THREE.Color('#ff5500'), glow = new THREE.Color('#ff7a2e'), shade = new THREE.Color('#e84800'), top = new THREE.Color('#d94300');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), r = Math.hypot(p.getX(i), p.getZ(i));
      if (y < 0.001) c.copy(glow).lerp(shade, THREE.MathUtils.smoothstep(r, 1, R - COVE));
      else if (y < 7) c.copy(shade).lerp(wall, THREE.MathUtils.smoothstep(y, 0.4, 6));
      else c.copy(wall).lerp(top, THREE.MathUtils.smoothstep(y, 13, WALL_TOP));
      c.toArray(col, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  useFrame(() => { mat.current!.color.setScalar(1 - 0.16 * THREE.MathUtils.clamp(rig.focus.x, 0, 1)); });
  return <mesh geometry={geometry}><meshBasicMaterial ref={mat} vertexColors side={THREE.DoubleSide} toneMapped={false} /></mesh>;
}

function Panels({ textures, active, open, onPick }: { textures: Textures; active: number; open: boolean; onPick: (i: number) => void }) {
  const rig = useRig();
  const gl = useThree((s) => s.gl);
  const geo = useMemo(() => curved(PANEL_R, PANEL_ARC, PANEL_H), []);
  const signGeo = useMemo(() => curved(R - 0.06, (27 * Math.PI) / 180, 3.95), []);
  const shadowGeo = useMemo(() => curved(PANEL_R + 0.12, PANEL_ARC * 1.13, PANEL_H * 1.26), []);
  const shadows = useRef<THREE.InstancedMesh>(null);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    for (let i = 0; i < COUNT; i++) {
      m.position.set(0, tierY(i) - 0.28, 0);
      m.rotation.y = -i * STEP;
      m.updateMatrix();
      shadows.current!.setMatrixAt(i, m.matrix);
    }
    shadows.current!.instanceMatrix.needsUpdate = true;
    shadows.current!.computeBoundingSphere();
  }, []);

  useFrame((_, delta) => {
    const k = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    for (let i = 0; i < COUNT; i++) {
      const g = groups.current[i], m = mats.current[i];
      if (!g || !m) continue;
      const bright = open && i !== active ? 0.42 : 1;
      m.color.setScalar(m.color.r + (bright - m.color.r) * k);
      // The current or hovered panel floats a little nearer
      const near = open ? (i === active ? 0.955 : 1) : rig.hover === i ? 0.965 : i === active ? 0.98 : 1;
      const s = g.scale.x + (near - g.scale.x) * k;
      g.scale.set(s, 1, s);
    }
  });

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); if (e.pointerType === 'mouse') { rig.hover = i; gl.domElement.style.cursor = 'pointer'; } };
  const out = (i: number) => () => { if (rig.hover === i) { rig.hover = null; gl.domElement.style.cursor = ''; } };

  return (
    <>
      <instancedMesh ref={shadows} args={[shadowGeo, undefined, COUNT]} raycast={() => null} renderOrder={1}>
        <meshBasicMaterial map={textures.shadow} transparent depthWrite={false} toneMapped={false} />
      </instancedMesh>
      {CHAPTERS.map((name, c) => (
        <mesh key={name} geometry={signGeo} position-y={tierY(0)} rotation-y={-(c * 3 - 1.5) * STEP} raycast={() => null} renderOrder={2}>
          <meshBasicMaterial map={textures.signs[c]} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      {PANELS.map((p, i) => (
        <group key={p.art} ref={(g) => { groups.current[i] = g; }} position-y={tierY(i)} rotation-y={-i * STEP}>
          <mesh geometry={geo} renderOrder={3} onClick={(e) => { if (e.delta < 8) { e.stopPropagation(); onPick(i); } }} onPointerOver={over(i)} onPointerOut={out(i)}>
            <meshBasicMaterial ref={(m) => { mats.current[i] = m; }} map={textures.panels[i]} transparent alphaTest={0.02} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Low-poly rock. Repeatable noise, flat shading, slightly different colour per face. */
function Mound() {
  const geometry = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 7);
    const p = g.attributes.position, v = new THREE.Vector3();
    const n = (x: number, y: number, z: number) => Math.sin(x * 3.1 + z * 1.7) * 0.5 + Math.sin(y * 4.3 - x * 2.2) * 0.3 + Math.sin(z * 6.7 + y * 3.4 + x * 5.1) * 0.24;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + n(v.x, v.y, v.z) * 0.13 + Math.sin(v.y * 13) * 0.018;
      const flat = Math.min(v.y * k, 0.86 + v.y * 0.04); // level top to stand on
      p.setXYZ(i, v.x * k * 2.75, flat * (MOUND_H / 0.9), v.z * k * 2.5);
    }
    const col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      c.set('#b43c0c').lerp(new THREE.Color('#e0672c'), THREE.MathUtils.clamp(y / MOUND_H, 0, 1) * 0.7 + r * 0.3);
      for (let q = 0; q < 3; q++) c.toArray(col, (i + q) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const rocks = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4, d = 3 + ((i * 7) % 5) * 0.42, s = 0.12 + ((i * 5) % 7) * 0.05;
      m.position.set(Math.sin(a) * d, s * 0.4, Math.cos(a) * d);
      m.rotation.set(i, i * 2, i * 3);
      m.scale.set(s * 1.3, s, s);
      m.updateMatrix();
      rocks.current!.setMatrixAt(i, m.matrix);
    }
    rocks.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial vertexColors flatShading roughness={0.95} /></mesh>
      <instancedMesh ref={rocks} args={[undefined, undefined, 14]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#c24a16" flatShading roughness={0.95} />
      </instancedMesh>
    </>
  );
}

function GroundShadow() {
  const map = useMemo(() => {
    const el = document.createElement('canvas');
    el.width = el.height = 256;
    const c = el.getContext('2d')!, g = c.createRadialGradient(128, 128, 30, 128, 128, 128);
    g.addColorStop(0, 'rgba(110,26,0,0.75)'); g.addColorStop(0.45, 'rgba(120,30,0,0.38)'); g.addColorStop(1, 'rgba(130,34,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={0.012} raycast={() => null}><planeGeometry args={[11, 11]} /><meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow raycast={() => null}><circleGeometry args={[R - COVE, 48]} /><shadowMaterial color="#6e1a00" opacity={0.28} transparent depthWrite={false} /></mesh>
    </>
  );
}

/** Lights travel with the visitor, so the guide keeps the same warm rim light at every stop. */
function Lights() {
  const rig = useRig();
  const group = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 3, 0); return o; }, []);
  useEffect(() => { sun.current!.target = target; rim.current!.target = target; }, [target]);
  useFrame(() => { group.current!.rotation.y = -rig.turn.x * STEP; });
  return (
    <>
      <hemisphereLight args={['#fff1e6', '#ff6a1f', 1.7]} />
      <primitive object={target} />
      <group ref={group}>
        <directionalLight ref={sun} position={[-6, 12, 8]} intensity={2.1} color="#fff4ea" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={5}
          shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={2} shadow-camera-far={28} />
        <directionalLight ref={rim} position={[5, 7, -9]} intensity={3} color="#ffb27a" />
      </group>
    </>
  );
}

/** Springs, camera path and snapping. The only place the camera is moved. */
function CameraRig({ onStop }: { onStop: (i: number) => void }) {
  const rig = useRig();
  const last = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size, clock }, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const dt = Math.min(delta, 0.05);
    const { turn, focus, height } = rig;

    if (rig.lastInput && performance.now() / 1000 - rig.lastInput > SNAP_AFTER) {
      turn.to = rig.dir > 0 ? Math.ceil(turn.to - 0.15) : Math.floor(turn.to + 0.15);
      rig.lastInput = 0;
    }
    const stop = Math.round(turn.to);
    height.to = tierY(stop);
    if (calm) for (const s of [turn, focus, height]) { s.x = s.to; s.v = 0; }
    else {
      step(turn, dt, 26, 9);
      step(focus, dt, 34, 10.5);
      step(height, dt, 26, 9);
    }
    if (mod(stop) !== last.current) { last.current = mod(stop); onStop(last.current); }

    const portrait = size.width / size.height < 0.9;
    const aspect = size.width / size.height;
    const wide = !portrait && size.width >= 768;
    const a = turn.x * STEP, sx = Math.sin(a), sz = -Math.cos(a); // forward
    const rx = Math.cos(a), rz = Math.sin(a); // right
    const f = focus.x;

    // Gallery view: behind the guide
    const back = 8, side = portrait ? 0.55 : 1.75;
    const sway = calm ? 0 : Math.sin(clock.elapsedTime * 0.45) * 0.05;
    const gy = 4.5 + sway, glook = (portrait ? 7.1 : 6.1) + (height.x - tierY(1)) * (portrait ? 0.32 : 0.17);
    const gfov = portrait ? 52 : 42;

    // Focus view: square on to the panel, far enough back to fit it beside the drawer
    const ffov = portrait ? 92 : 42; // wide on phones, so the camera can stand in front of the guide
    const panelW = 2 * PANEL_R * 0.955 * Math.sin(PANEL_ARC / 2);
    const room = wide ? Math.max(0.45, 1 - 440 / size.width) : 1;
    const need = Math.max((panelW * (portrait ? 1.12 : 1.1)) / (aspect * room), (PANEL_H * 1.5) / (portrait ? 0.45 : 1));
    const dist = need / (2 * Math.tan(THREE.MathUtils.degToRad(ffov / 2)));
    const fr = PANEL_R * 0.955 - dist;

    const fwd = THREE.MathUtils.lerp(-back, fr, f), lat = side * (1 - f);
    cam.position.set(sx * fwd + rx * lat, THREE.MathUtils.lerp(gy, height.x, f), sz * fwd + rz * lat);
    look.set(sx * R + rx * lat, THREE.MathUtils.lerp(glook, height.x, f), sz * R + rz * lat);
    cam.lookAt(look);
    cam.fov = THREE.MathUtils.lerp(gfov, ffov, f);
    cam.aspect = aspect;
    // Slide the picture out from under the drawer
    const ox = wide ? 212 * f : 0, oy = portrait ? size.height * 0.135 * f : 0;
    cam.setViewOffset(size.width, size.height, ox, oy, size.width, size.height);
    cam.updateProjectionMatrix();
  }, -1);
  return null;
}

/** Lowers the pixel ratio if the device cannot keep up. */
function KeepSmooth() {
  const setDpr = useThree((s) => s.setDpr);
  const t = useRef({ sum: 0, n: 0, level: 0 });
  useFrame((_, delta) => {
    const s = t.current;
    if (delta > 0.25 || s.level === 2) return; // tab was hidden, or already at the lowest setting
    s.sum += delta;
    if (++s.n < 90) return;
    if (s.sum / s.n > 1 / 48) { s.level += 1; setDpr(s.level === 1 ? 1 : 0.75); }
    s.sum = s.n = 0;
  });
  return null;
}

export function Scene(props: { textures: Textures; active: number; open: boolean; onPick: (i: number) => void; onStop: (i: number) => void }) {
  return (
    <>
      <CameraRig onStop={props.onStop} />
      <KeepSmooth />
      <Lights />
      <Room />
      <GroundShadow />
      <Panels textures={props.textures} active={props.active} open={props.open} onPick={props.onPick} />
      <Mound />
      <Guide />
    </>
  );
}
