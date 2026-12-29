import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { bindSceneListeners, sceneState } from './sceneState';

const Scene = lazy(() => import('./Scene'));
const KEY = 'lhag-scene-quality';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    const gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // browsers allow only a few at once
    return !!gl;
  } catch {
    return false;
  }
};

const readQuality = () => {
  try {
    const q = sessionStorage.getItem(KEY);
    if (q === 'lite' || q === 'off') return q;
  } catch { /* storage blocked */ }
  // Phones and laptops with little memory start on the light version instead of stuttering first.
  return navigator.deviceMemory <= 4 || navigator.connection?.saveData ? 'lite' : 'high';
};

class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('3D scene disabled:', err); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** The page never waits for this: a still glow shows first and the 3D scene fades in over it. */
export default function SceneLayer({ route }) {
  const [ok] = useState(hasWebGL);
  const [quality, setQuality] = useState(readQuality);
  const [ready, setReady] = useState(false);

  const changeQuality = useCallback((q) => {
    setQuality(q);
    try { sessionStorage.setItem(KEY, q); } catch { /* storage blocked */ }
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => { bindSceneListeners(); }, []);
  useEffect(() => { sceneState.route = route; }, [route]);
  const live = ok && quality !== 'off';
  useEffect(() => { document.documentElement.dataset.scene = live ? quality : 'off'; }, [live, quality]);

  return (
    <div className="scene-layer" aria-hidden="true">
      <div className="scene-fallback" />
      {live && (
        <div className={`scene-live ${ready ? 'is-ready' : ''}`}>
          <Boundary>
            <Suspense fallback={null}>
              <Scene onReady={onReady} quality={quality} onQualityChange={changeQuality} />
            </Suspense>
          </Boundary>
        </div>
      )}
      <div className="scene-vignette" />
      <div className="grain" />
    </div>
  );
}
