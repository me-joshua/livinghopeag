import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial } from '@react-three/drei';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sceneState } from './sceneState';

const damp = THREE.MathUtils.damp;

/* ------------------------------------------------------------------ */
/* Dawn sun: radial glow + seamless animated god-rays                  */
/* ------------------------------------------------------------------ */
const sunShader = {
  uniforms: { uTime: { value: 0 }, uIntensity: { value: 1 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime; uniform float uIntensity; varying vec2 vUv;
    void main() {
      vec2 p = vUv - 0.5;
      float r = length(p);
      float a = atan(p.y, p.x);
      float t = uTime;
      float r1 = sin(a * 14.0 + t * 0.20 + 2.0 * sin(a * 5.0 + t * 0.30));
      float r2 = sin(a * 23.0 - t * 0.15 + 1.5 * sin(a * 3.0 - t * 0.22));
      float r3 = sin(a * 7.0 + t * 0.05);
      float rays = pow(clamp(0.5 + 0.22 * (r1 + r2) + 0.12 * r3, 0.0, 1.0), 4.0);
      float core = smoothstep(0.075, 0.0, r);
      float glow = exp(-r * 9.0);
      float halo = exp(-r * 3.2);
      float rayMask = rays * exp(-r * 3.4) * 1.4 * smoothstep(0.02, 0.09, r);
      vec3 deep = vec3(0.30, 0.10, 0.42);
      vec3 ember = vec3(1.0, 0.42, 0.16);
      vec3 amber = vec3(1.0, 0.70, 0.32);
      vec3 white = vec3(1.0, 0.96, 0.88);
      vec3 col = deep * halo * 0.55 + ember * glow * 0.9 + amber * rayMask + white * core * 1.6 + amber * glow * 0.6;
      float alpha = clamp(halo * 0.5 + glow + rayMask + core, 0.0, 1.0);
      gl_FragColor = vec4(col * uIntensity, alpha * uIntensity);
    }
  `,
};

function Sun({ mobile }) {
  const mesh = useRef();
  const mat = useRef();
  useFrame((state, dt) => {
    const s = sceneState;
    mat.current.uniforms.uTime.value += dt * s.motion;
    const home = s.route === 'home';
    const hero = home ? s.heroProgress : 1;
    const targetI = s.route === 'home' ? 1 - hero * 0.45 : 0.55;
    mat.current.uniforms.uIntensity.value = damp(mat.current.uniforms.uIntensity.value, targetI, 2.5, dt);
    const tx = home ? 0 : mobile ? 0 : 3.6;
    const ty = home ? 0.35 + hero * 1.2 : mobile ? 1.6 : 0.6;
    mesh.current.position.x = damp(mesh.current.position.x, tx, 2, dt);
    mesh.current.position.y = damp(mesh.current.position.y, ty, 2, dt);
  });
  return (
    <mesh ref={mesh} position={[0, 0.35, -7]} renderOrder={-1}>
      <planeGeometry args={[30, 30]} />
      <shaderMaterial
        ref={mat}
        args={[sunShader]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Living water: a sea of wave-driven light points                      */
/* ------------------------------------------------------------------ */
const waterShader = {
  uniforms: { uTime: { value: 0 }, uPixel: { value: 1 }, uFade: { value: 1 } },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uPixel;
    varying float vAlpha; varying float vGlow;
    void main() {
      vec3 p = position;
      float w = sin(p.x * 0.55 + uTime * 0.8) * 0.16
              + sin(p.z * 0.85 + uTime * 0.6) * 0.12
              + sin((p.x + p.z) * 0.33 + uTime * 0.45) * 0.22;
      p.y += w;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float dist = -mv.z;
      gl_PointSize = uPixel * (16.0 / dist);
      vAlpha = smoothstep(30.0, 7.0, dist) * smoothstep(1.5, 4.5, dist);
      vGlow = exp(-abs(p.x) * 0.32) * (0.55 + w * 1.6);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uFade;
    varying float vAlpha; varying float vGlow;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float s = smoothstep(0.5, 0.0, d);
      vec3 cool = vec3(0.32, 0.42, 0.95);
      vec3 gold = vec3(1.0, 0.72, 0.38);
      vec3 col = mix(cool, gold, clamp(vGlow, 0.0, 1.0));
      gl_FragColor = vec4(col, s * vAlpha * 0.85 * uFade);
    }
  `,
};

function Water({ mobile }) {
  const mat = useRef();
  const group = useRef();
  const { gl } = useThree();
  const geometry = useMemo(() => {
    const cols = mobile ? 80 : 130;
    const rows = mobile ? 70 : 100;
    const arr = new Float32Array(cols * rows * 3);
    let i = 0;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        arr[i++] = (c / (cols - 1) - 0.5) * 44;
        arr[i++] = 0;
        arr[i++] = -28 + (r / (rows - 1)) * 32;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, [mobile]);

  useFrame((_, dt) => {
    const s = sceneState;
    mat.current.uniforms.uTime.value += dt * s.motion;
    mat.current.uniforms.uPixel.value = gl.getPixelRatio() * (mobile ? 1.4 : 1.8);
    const fade = s.route === 'home' ? 1 : 0.55;
    mat.current.uniforms.uFade.value = damp(mat.current.uniforms.uFade.value, fade, 2, dt);
    const ty = s.route === 'home' ? -2.4 - s.heroProgress * 0.8 : -3.1;
    group.current.position.y = damp(group.current.position.y, ty, 2, dt);
  });

  return (
    <group ref={group} position={[0, -2.4, 0]}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial ref={mat} args={[waterShader]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Rising embers                                                        */
/* ------------------------------------------------------------------ */
const emberShader = {
  uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uPixel;
    attribute float aRand;
    varying float vTw;
    void main() {
      vec3 p = position;
      float speed = 0.18 + aRand * 0.45;
      p.y = mod(p.y + uTime * speed + 6.0, 12.0) - 5.0;
      p.x += sin(uTime * 0.4 + aRand * 6.2831) * 0.35;
      p.z += cos(uTime * 0.3 + aRand * 4.0) * 0.25;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vTw = 0.55 + 0.45 * sin(uTime * (1.0 + aRand * 3.0) + aRand * 20.0);
      float edge = smoothstep(-5.0, -3.5, p.y) * smoothstep(7.0, 4.0, p.y);
      vTw *= edge;
      gl_PointSize = uPixel * (6.0 + aRand * 10.0) / -mv.z;
    }
  `,
  fragmentShader: /* glsl */ `
    varying float vTw;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float s = pow(smoothstep(0.5, 0.0, d), 1.6);
      gl_FragColor = vec4(vec3(1.0, 0.78, 0.48) * 1.2, s * vTw);
    }
  `,
};

function Embers({ count }) {
  const mat = useRef();
  const { gl } = useThree();
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const rand = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = -9 + Math.random() * 13;
      rand[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));
    return g;
  }, [count]);

  useFrame((_, dt) => {
    mat.current.uniforms.uTime.value += dt * sceneState.motion;
    mat.current.uniforms.uPixel.value = gl.getPixelRatio() * 10;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={mat} args={[emberShader]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ------------------------------------------------------------------ */
/* The glass cross                                                      */
/* ------------------------------------------------------------------ */
const INK = new THREE.Color('#07060b');

function GlassCross({ mobile, lite }) {
  const group = useRef();
  const inner = useRef();
  const geometry = useMemo(() => {
    const beam = new RoundedBoxGeometry(0.52, 3.3, 0.52, 6, 0.12);
    const bar = new RoundedBoxGeometry(2.1, 0.52, 0.52, 6, 0.12);
    bar.translate(0, 0.62, 0);
    const merged = mergeGeometries([beam, bar]);
    merged.translate(0, -0.25, 0);
    merged.computeVertexNormals();
    return merged;
  }, []);

  useFrame((state, dt) => {
    const s = sceneState;
    const t = state.clock.elapsedTime;
    const home = s.route === 'home';
    const hero = home ? s.heroProgress : 1;

    let tx; let ty; let tz; let ts;
    if (home) {
      tx = THREE.MathUtils.lerp(0, mobile ? 0 : 3.2, hero);
      ty = THREE.MathUtils.lerp(0.25, mobile ? 1.4 : 0.3, hero);
      tz = THREE.MathUtils.lerp(0, -2.5, hero);
      ts = THREE.MathUtils.lerp(mobile ? 0.82 : 1, 0.7, hero);
    } else if (mobile) {
      tx = 0; ty = 1.5; tz = -4; ts = 0.62;
    } else {
      tx = 3.4; ty = 0.25; tz = -2.4; ts = 0.72;
    }
    const g = group.current;
    g.position.x = damp(g.position.x, tx, 2.2, dt);
    g.position.y = damp(g.position.y, ty + Math.sin(t * 0.8) * 0.08 * s.motion, 2.2, dt);
    g.position.z = damp(g.position.z, tz, 2.2, dt);
    const sc = damp(g.scale.x, ts, 2.2, dt);
    g.scale.setScalar(sc);

    inner.current.rotation.y += dt * (0.18 + hero * 0.25) * s.motion;
    g.rotation.x = damp(g.rotation.x, -s.mouse.y * 0.25, 3, dt);
    g.rotation.z = damp(g.rotation.z, -s.mouse.x * 0.12, 3, dt);
  });

  return (
    <group ref={group}>
      <group ref={inner}>
        <mesh geometry={geometry}>
          {lite ? (
            // Cheap "glass": reflective, translucent, softly lit from within. No extra render pass.
            <meshPhysicalMaterial
              color="#fff1dc"
              roughness={0.12}
              metalness={0.15}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transparent
              opacity={0.6}
              envMapIntensity={2.2}
              emissive="#ff9a4a"
              emissiveIntensity={0.18}
            />
          ) : (
            <MeshTransmissionMaterial
              backside
              backsideThickness={0.4}
              samples={mobile ? 3 : 6}
              resolution={mobile ? 256 : 768}
              transmission={1}
              thickness={1.1}
              roughness={0.04}
              ior={1.45}
              chromaticAberration={0.55}
              anisotropicBlur={0.15}
              distortion={0.25}
              distortionScale={0.35}
              temporalDistortion={0.08}
              clearcoat={1}
              attenuationDistance={2.4}
              attenuationColor="#ffe2b8"
              color="#fff8ee"
              background={INK}
            />
          )}
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig: parallax with pointer + scroll                          */
/* ------------------------------------------------------------------ */
function Rig() {
  const { camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = sceneState;
    const hero = s.route === 'home' ? s.heroProgress : 0.6;
    camera.position.x = damp(camera.position.x, s.mouse.x * 0.45, 2.5, dt);
    camera.position.y = damp(camera.position.y, 0.15 + s.mouse.y * 0.3 - hero * 0.35, 2.5, dt);
    look.set(0, 0.1 - hero * 0.2, 0);
    camera.lookAt(look);
  });
  return null;
}

function Frameloop() {
  // Pause rendering while the tab is hidden to save battery.
  const { setFrameloop } = useThree();
  useEffect(() => {
    const onVis = () => setFrameloop(document.hidden ? 'never' : 'always');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [setFrameloop]);
  return null;
}

/**
 * Watches the real frame rate and steps quality down on weak devices:
 * high → lite (cheap glass, fewer points, 1x DPR) → off (static CSS glow).
 */
function QualityGuard({ quality, onChange }) {
  const acc = useRef({ warm: 0, t: 0, n: 0 });
  useEffect(() => { acc.current = { warm: 0, t: 0, n: 0 }; }, [quality]);
  useFrame((_, dt) => {
    const a = acc.current;
    if (dt > 1) return; // ignore tab-refocus / shader-compile hiccups
    if (a.warm < 1.5) { a.warm += dt; return; }
    a.t += dt; a.n += 1;
    if (a.t < 2.5) return;
    const fps = a.n / a.t;
    a.t = 0; a.n = 0;
    if (quality === 'high' && fps < 30) onChange('lite');
    else if (quality === 'lite' && fps < 20) onChange('off');
  });
  return null;
}

export default function Scene({ onReady, quality = 'high', onQualityChange }) {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const lite = quality !== 'high';
  return (
    <Canvas
      className="scene-canvas"
      dpr={lite ? 1 : [1, mobile ? 1.5 : 1.75]}
      camera={{ position: [0, 0.15, 8.5], fov: mobile ? 50 : 36, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
        onReady?.();
      }}
      style={{ pointerEvents: 'none' }}
    >
      <color attach="background" args={['#07060b']} />
      <fog attach="fog" args={['#07060b', 10, 30]} />
      <Sun mobile={mobile} />
      <Water mobile={mobile || lite} />
      <Embers count={mobile || lite ? 450 : 1400} />
      <GlassCross mobile={mobile} lite={lite} />
      <QualityGuard quality={quality} onChange={onQualityChange} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5} color="#ffd29a" position={[0, 5, -3]} scale={[10, 2, 1]} />
        <Lightformer form="ring" intensity={4} color="#ff8a4c" position={[-4, 0.5, 2]} scale={3} />
        <Lightformer form="rect" intensity={2.5} color="#8fa8ff" position={[4, -1, 3]} scale={[3, 6, 1]} />
        <Lightformer form="circle" intensity={6} color="#fff3dc" position={[0, 0.3, -6]} scale={4} />
      </Environment>
      <Rig />
      <Frameloop />
    </Canvas>
  );
}
