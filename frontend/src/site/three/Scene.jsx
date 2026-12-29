import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshTransmissionMaterial } from '@react-three/drei';
import { sceneState } from './sceneState';

const damp = THREE.MathUtils.damp;
const INK_HEX = '#030817';
const INK = new THREE.Color(INK_HEX);

/*
 * Palette follows the church logo: deep navy, royal blue, white, with a red accent.
 * Layout: on desktop the cross and its light sit to the RIGHT of the headline so text stays readable.
 */
const layout = (route, hero, mobile) => {
  const home = route === 'home';
  if (mobile) {
    return home
      ? { x: 0, y: 1.9 + hero * 0.6, z: -1.6 - hero * 2, s: 0.62, sun: 0.42 - hero * 0.12, sunX: 0, sunY: 2.2 }
      : { x: 0, y: 2.1, z: -4.5, s: 0.55, sun: 0.22, sunX: 0, sunY: 2.4 };
  }
  return home
    ? { x: 2.55 + hero * 0.7, y: 0.15 + hero * 0.2, z: -0.4 - hero * 2.2, s: 0.92 - hero * 0.2, sun: 0.6 - hero * 0.25, sunX: 4.3 + hero * 1.2, sunY: 0.45 + hero * 0.8 }
    : { x: 3.5, y: 0.2, z: -2.6, s: 0.7, sun: 0.28, sunX: 4.9, sunY: 0.5 };
};

/* ------------------------------------------------------------------ */
/* Glory light: soft radial glow + seamless slow rays                   */
/* ------------------------------------------------------------------ */
const sunShader = {
  uniforms: { uTime: { value: 0 }, uIntensity: { value: 0.6 } },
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
      float r1 = sin(a * 12.0 + t * 0.12 + 2.0 * sin(a * 5.0 + t * 0.2));
      float r2 = sin(a * 19.0 - t * 0.09 + 1.5 * sin(a * 3.0 - t * 0.15));
      float rays = pow(clamp(0.5 + 0.22 * (r1 + r2), 0.0, 1.0), 5.0);
      float core = smoothstep(0.06, 0.0, r);
      float glow = exp(-r * 10.0);
      float halo = exp(-r * 3.6);
      float rayMask = rays * exp(-r * 4.2) * smoothstep(0.03, 0.1, r);
      float ring = exp(-pow((r - 0.16) * 28.0, 2.0)) * 0.12;            // faint red rim (logo accent)
      vec3 navy  = vec3(0.06, 0.16, 0.48);
      vec3 royal = vec3(0.30, 0.48, 1.00);
      vec3 ice   = vec3(0.78, 0.86, 1.00);
      vec3 red   = vec3(0.89, 0.15, 0.18);
      vec3 col = navy * halo * 0.7 + royal * glow * 0.8 + ice * rayMask * 0.9 + vec3(1.0) * core * 1.2 + red * ring;
      float alpha = clamp(halo * 0.55 + glow + rayMask + core + ring, 0.0, 1.0);
      gl_FragColor = vec4(col * uIntensity, alpha * uIntensity);
    }
  `,
};

function Sun({ mobile }) {
  const mesh = useRef();
  const mat = useRef();
  useFrame((_, dt) => {
    const s = sceneState;
    const L = layout(s.route, s.route === 'home' ? s.heroProgress : 1, mobile);
    mat.current.uniforms.uTime.value += dt * s.motion;
    mat.current.uniforms.uIntensity.value = damp(mat.current.uniforms.uIntensity.value, L.sun, 2.5, dt);
    mesh.current.position.x = damp(mesh.current.position.x, L.sunX, 2, dt);
    mesh.current.position.y = damp(mesh.current.position.y, L.sunY, 2, dt);
  });
  return (
    <mesh ref={mesh} position={[mobile ? 0 : 4.3, 0.45, -7]} renderOrder={-1}>
      <planeGeometry args={[26, 26]} />
      <shaderMaterial ref={mat} args={[sunShader]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Living water: a sea of wave-driven light points                      */
/* ------------------------------------------------------------------ */
const waterShader = {
  uniforms: { uTime: { value: 0 }, uPixel: { value: 1 }, uFade: { value: 1 }, uGlowX: { value: 2.7 } },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uPixel; uniform float uGlowX;
    varying float vAlpha; varying float vGlow;
    void main() {
      vec3 p = position;
      float w = sin(p.x * 0.55 + uTime * 0.7) * 0.15
              + sin(p.z * 0.85 + uTime * 0.5) * 0.11
              + sin((p.x + p.z) * 0.33 + uTime * 0.4) * 0.2;
      p.y += w;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      float dist = -mv.z;
      gl_PointSize = uPixel * (15.0 / dist);
      vAlpha = smoothstep(30.0, 7.0, dist) * smoothstep(1.5, 4.5, dist);
      vGlow = exp(-abs(p.x - uGlowX) * 0.35) * (0.5 + w * 1.5);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uFade;
    varying float vAlpha; varying float vGlow;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float s = smoothstep(0.5, 0.0, d);
      vec3 deep = vec3(0.16, 0.30, 0.85);
      vec3 ice  = vec3(0.82, 0.89, 1.0);
      vec3 col = mix(deep, ice, clamp(vGlow, 0.0, 1.0));
      gl_FragColor = vec4(col, s * vAlpha * 0.65 * uFade);
    }
  `,
};

function Water({ mobile, dense }) {
  const mat = useRef();
  const group = useRef();
  const { gl } = useThree();
  const geometry = useMemo(() => {
    const cols = dense ? 130 : 80;
    const rows = dense ? 100 : 70;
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
  }, [dense]);

  useFrame((_, dt) => {
    const s = sceneState;
    const L = layout(s.route, s.route === 'home' ? s.heroProgress : 1, mobile);
    const u = mat.current.uniforms;
    u.uTime.value += dt * s.motion;
    u.uPixel.value = gl.getPixelRatio() * (mobile ? 1.4 : 1.8);
    u.uGlowX.value = damp(u.uGlowX.value, L.sunX, 2, dt);
    u.uFade.value = damp(u.uFade.value, s.route === 'home' ? 1 - s.heroProgress * 0.4 : 0.45, 2, dt);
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
/* Rising sparks of light                                               */
/* ------------------------------------------------------------------ */
const emberShader = {
  uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uPixel;
    attribute float aRand;
    varying float vTw; varying float vRed;
    void main() {
      vec3 p = position;
      float speed = 0.15 + aRand * 0.4;
      p.y = mod(p.y + uTime * speed + 6.0, 12.0) - 5.0;
      p.x += sin(uTime * 0.4 + aRand * 6.2831) * 0.35;
      p.z += cos(uTime * 0.3 + aRand * 4.0) * 0.25;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      vTw = 0.5 + 0.5 * sin(uTime * (1.0 + aRand * 3.0) + aRand * 20.0);
      vTw *= smoothstep(-5.0, -3.5, p.y) * smoothstep(7.0, 4.0, p.y);
      vRed = step(0.93, aRand);
      gl_PointSize = uPixel * (5.0 + aRand * 8.0) / -mv.z;
    }
  `,
  fragmentShader: /* glsl */ `
    varying float vTw; varying float vRed;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float s = pow(smoothstep(0.5, 0.0, d), 1.6);
      vec3 col = mix(vec3(0.82, 0.88, 1.0), vec3(1.0, 0.35, 0.38), vRed);
      gl_FragColor = vec4(col, s * vTw * 0.8);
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
/* The cross: one continuous outline, filleted corners, smooth bevel    */
/* ------------------------------------------------------------------ */
const roundedShape = (pts, radii) => {
  const shape = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i += 1) {
    const p = pts[i];
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const r = radii[i];
    const v1 = new THREE.Vector2(prev[0] - p[0], prev[1] - p[1]).normalize().multiplyScalar(r);
    const v2 = new THREE.Vector2(next[0] - p[0], next[1] - p[1]).normalize().multiplyScalar(r);
    const a = [p[0] + v1.x, p[1] + v1.y];
    const b = [p[0] + v2.x, p[1] + v2.y];
    if (i === 0) shape.moveTo(a[0], a[1]); else shape.lineTo(a[0], a[1]);
    shape.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  shape.closePath();
  return shape;
};

const crossGeometry = () => {
  // Classic Latin proportions: the crossbar sits in the upper third.
  const w = 0.22; // half beam thickness
  const arm = 1.02; // half crossbar length
  const top = 1.45;
  const bottom = -2.05;
  const bar = 0.72; // crossbar centre
  const pts = [
    [-w, top], [w, top], [w, bar + w], [arm, bar + w], [arm, bar - w], [w, bar - w],
    [w, bottom], [-w, bottom], [-w, bar - w], [-arm, bar - w], [-arm, bar + w], [-w, bar + w],
  ];
  const outer = 0.07;
  const inner = 0.16;
  const radii = [outer, outer, inner, outer, outer, inner, outer, outer, inner, outer, outer, inner];
  const geo = new THREE.ExtrudeGeometry(roundedShape(pts, radii), {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.075,
    bevelSegments: 10,
    curveSegments: 20,
  });
  geo.center();
  geo.translate(0, -0.1, 0);
  geo.computeVertexNormals();
  return geo;
};

function GlassCross({ mobile, lite }) {
  const group = useRef();
  const inner = useRef();
  const geometry = useMemo(crossGeometry, []);

  useFrame((state, dt) => {
    const s = sceneState;
    const t = state.clock.elapsedTime;
    const hero = s.route === 'home' ? s.heroProgress : 1;
    const L = layout(s.route, hero, mobile);
    const g = group.current;
    g.position.x = damp(g.position.x, L.x, 2.2, dt);
    g.position.y = damp(g.position.y, L.y + Math.sin(t * 0.7) * 0.06 * s.motion, 2.2, dt);
    g.position.z = damp(g.position.z, L.z, 2.2, dt);
    g.scale.setScalar(damp(g.scale.x, L.s, 2.2, dt));

    // Gentle, reverent turn instead of a constant spin: sways around facing the viewer.
    inner.current.rotation.y = Math.sin(t * 0.22 * s.motion) * 0.55 + hero * 0.6;
    g.rotation.x = damp(g.rotation.x, -s.mouse.y * 0.18, 3, dt);
    g.rotation.y = damp(g.rotation.y, s.mouse.x * 0.25, 3, dt);
  });

  return (
    <group ref={group} position={[mobile ? 0 : 2.55, mobile ? 1.9 : 0.15, -0.4]}>
      <group ref={inner}>
        <mesh name="cross" geometry={geometry}>
          {lite ? (
            <meshPhysicalMaterial
              color="#ffffff"
              roughness={0.06}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.03}
              transparent
              opacity={0.82}
              envMapIntensity={3.2}
              emissive="#6f9bff"
              emissiveIntensity={0.32}
            />
          ) : (
            <MeshTransmissionMaterial
              backside
              backsideThickness={0.3}
              samples={mobile ? 4 : 6}
              resolution={mobile ? 256 : 512}
              backsideResolution={256}
              transmission={1}
              thickness={0.55}
              roughness={0.06}
              ior={1.5}
              chromaticAberration={0.18}
              anisotropicBlur={0.08}
              distortion={0.06}
              distortionScale={0.2}
              temporalDistortion={0.02}
              clearcoat={1}
              clearcoatRoughness={0.02}
              attenuationDistance={3}
              attenuationColor="#ffffff"
              color="#ffffff"
              envMapIntensity={2.6}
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
    camera.position.x = damp(camera.position.x, s.mouse.x * 0.35, 2.5, dt);
    camera.position.y = damp(camera.position.y, 0.15 + s.mouse.y * 0.25 - hero * 0.35, 2.5, dt);
    look.set(0, 0.1 - hero * 0.2, 0);
    camera.lookAt(look);
  });
  return null;
}

/**
 * Has the graphics driver build every material before the first frame, in the background. Without this
 * the page freezes for up to a second. The glass is drawn three ways (see MeshTransmissionMaterial's
 * useFrame): to the screen, and from behind and in front into a texture. Each needs its own version.
 */
const prepare = async (gl, scene, camera) => {
  const glass = scene.getObjectByName('cross').material;
  const { side } = glass;
  const { toneMapping } = gl;
  const target = new THREE.WebGLRenderTarget(4, 4);
  gl.compile(scene, camera);
  gl.setRenderTarget(target);
  gl.toneMapping = THREE.NoToneMapping;
  [THREE.BackSide, side].forEach((from) => {
    glass.side = from;
    glass.needsUpdate = true;
    gl.compile(scene, camera);
  });
  gl.setRenderTarget(null);
  gl.toneMapping = toneMapping;
  target.dispose();
  // The driver works on all of them at once; look in now and then until it is done.
  while (!gl.info.programs.every((program) => program.isReady())) {
    await new Promise((resolve) => { setTimeout(resolve, 30); });
  }
};

/**
 * Draws the scene only as often as it needs to be.
 *  - Home, at the top: every frame, up to 60 a second.
 *  - Other pages, or scrolled past the top: 30 a second (it only drifts slowly there).
 *  - Hidden behind the Bible, a story, a menu or a photo: it glides into place, then stops.
 * It also watches the real frame rate and steps the quality down on weak devices:
 * high → lite (cheap glass, fewer points, 1x DPR) → off (static CSS glow).
 */
const SETTLE = 1500; // ms the scene keeps moving after it gets covered
function Loop({ quality, onQualityChange, onReady }) {
  const { advance, gl, scene, camera } = useThree();
  useEffect(() => {
    let raf = 0;
    let stopped = false;
    let started = false;
    let time = 0;
    let lastDraw = 0;
    let lastTick = 0;
    let coveredAt = 0;
    const watch = { warm: 0, ms: 0, n: 0 };

    const measure = (gap) => {
      if (gap > 1000) return; // the tab was in the background
      if (watch.warm < 1500) { watch.warm += gap; return; }
      watch.ms += gap; watch.n += 1;
      if (watch.ms < 2000) return;
      const fps = (watch.n / watch.ms) * 1000;
      watch.ms = 0; watch.n = 0;
      if (quality === 'high' && fps < 45) onQualityChange('lite');
      else if (quality === 'lite' && fps < 24) onQualityChange('off');
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const gap = now - lastTick;
      lastTick = now;

      const s = sceneState;
      const covered = s.overlay || s.route === 'covered';
      if (!covered) coveredAt = 0;
      else if (!coveredAt) coveredAt = now;
      else if (started && now - coveredAt > (s.overlay ? 0 : SETTLE)) return;

      measure(gap);
      const every = s.route === 'home' && s.heroProgress < 1 ? 1000 / 60 : 1000 / 30;
      if (now - lastDraw < every - 3) return;
      time += Math.min(now - lastDraw, 100) / 1000;
      lastDraw = now;
      advance(time);
      if (!started) { started = true; onReady?.(); }
    };

    const begin = () => { if (!stopped) raf = requestAnimationFrame((now) => { lastTick = now; lastDraw = now - 16; tick(now); }); };
    prepare(gl, scene, camera).then(begin, begin);
    return () => { stopped = true; cancelAnimationFrame(raf); };
  }, [advance, gl, scene, camera, quality, onQualityChange, onReady]);
  return null;
}

export default function Scene({ onReady, quality = 'high', onQualityChange }) {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const lite = quality !== 'high';
  return (
    <Canvas
      className="scene-canvas"
      frameloop="never" // drawn by <Loop>
      dpr={lite ? 1 : [1, 1.5]}
      camera={{ position: [0, 0.15, 8.5], fov: mobile ? 50 : 36, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        gl.debug.checkShaderErrors = import.meta.env.DEV; // asking for errors makes the page wait for the driver
      }}
      style={{ pointerEvents: 'none' }}
    >
      <color attach="background" args={[INK_HEX]} />
      <fog attach="fog" args={[INK_HEX, 10, 30]} />
      <Sun mobile={mobile} />
      <Water mobile={mobile} dense={!mobile && !lite} />
      <Embers count={mobile || lite ? 400 : 1100} />
      <GlassCross mobile={mobile} lite={lite} />
      <Environment resolution={256} frames={1}>
        {/* Studio-style lighting: soft white key, royal-blue fill, and a red rim from the logo. */}
        <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 5, -2]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={3} color="#4f7bff" position={[5, 0, 2]} scale={[2, 8, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#e3262f" position={[-5, 0.5, 1]} scale={[1.5, 7, 1]} />
        <Lightformer form="circle" intensity={4} color="#dfe8ff" position={[0, 0.3, -6]} scale={4} />
        <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[0, -4, 3]} scale={[8, 1, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[1, 1, 6]} scale={[4, 4, 1]} />
      </Environment>
      <Rig />
      <Loop quality={quality} onQualityChange={onQualityChange} onReady={onReady} />
    </Canvas>
  );
}
