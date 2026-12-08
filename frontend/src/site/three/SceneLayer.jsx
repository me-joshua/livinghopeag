import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { bindSceneListeners, sceneState } from './sceneState';

const Scene = lazy(() => import('./Scene'));
const KEY = 'lhag-scene-quality';

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
};

const readQuality = () => {
  try {
    const q = sessionStorage.getItem(KEY);
    if (q === 'lite' || q === 'off') return q;
  } catch { /* storage blocked */ }
  return 'high';
};

class Boundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('3D scene disabled:', err); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const Fallback = () => <div className="scene-fallback" aria-hidden="true" />;

export default function SceneLayer({ route, onReady }) {
  const [ok] = useState(() => typeof window !== 'undefined' && hasWebGL());
  const [quality, setQuality] = useState(readQuality);

  const changeQuality = useCallback((q) => {
    setQuality(q);
    try { sessionStorage.setItem(KEY, q); } catch { /* storage blocked */ }
  }, []);

  useEffect(() => { bindSceneListeners(); }, []);
  useEffect(() => { sceneState.route = route; }, [route]);
  useEffect(() => { document.documentElement.dataset.scene = ok ? quality : 'off'; }, [ok, quality]);
  useEffect(() => { if (!ok || quality === 'off') onReady?.(); }, [ok, quality, onReady]);

  const live = ok && quality !== 'off';
  return (
    <div className="scene-layer" aria-hidden="true">
      {live ? (
        <Boundary fallback={<Fallback />}>
          <Suspense fallback={<Fallback />}>
            <Scene onReady={onReady} quality={quality} onQualityChange={changeQuality} />
          </Suspense>
        </Boundary>
      ) : (
        <Fallback />
      )}
      <div className="scene-vignette" />
      <div className="grain" />
    </div>
  );
}
