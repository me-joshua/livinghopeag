import { useCallback, useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../../lib/api';

/*
 * Public content (events, sermons, photos…) with no waiting:
 *  1. what this visitor saw last time shows at once, from their own device;
 *  2. the latest version is fetched in the background and swapped in only if it changed.
 */
const PREFIX = 'lhag-data:';
const FRESH_S = 60; // same as s-maxage in backend/routes/public.js

const readSaved = (path) => {
  try { return JSON.parse(localStorage.getItem(PREFIX + path)) ?? undefined; } catch { return undefined; }
};
const save = (path, data) => {
  try { localStorage.setItem(PREFIX + path, JSON.stringify(data)); } catch { /* storage full or blocked */ }
};

const isAdmin = () => {
  try { return !!localStorage.getItem('adminToken'); } catch { return false; }
};

/** GET a public endpoint. `latest` skips the shared cache; admins always skip it, so they see their edits. */
export const getPublic = async (path, { latest = false } = {}) => {
  const query = latest || isAdmin() ? `?t=${Date.now()}` : '';
  const response = await fetch(`${API_BASE_URL}${path}${query}`);
  if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
  const result = await response.json();
  if (result.success === false) throw new Error(result.error || 'Request failed');
  return { data: result.data, isOld: Number(response.headers.get('age')) > FRESH_S };
};

export const useSiteData = (path, { fallback = null, enabled = true } = {}) => {
  const [data, setData] = useState(() => readSaved(path));
  const [settled, setSettled] = useState(false); // the first request has finished, well or badly
  const current = useRef(data);

  const refresh = useCallback(async ({ latest = true } = {}) => {
    try {
      const result = await getPublic(path, { latest });
      if (JSON.stringify(result.data) !== JSON.stringify(current.current)) {
        current.current = result.data;
        setData(result.data);
        save(path, result.data);
      }
      return result;
    } catch (error) {
      console.error(`Could not load ${path}:`, error); // keep showing what we have
      return null;
    } finally {
      setSettled(true);
    }
  }, [path]);

  useEffect(() => {
    if (!enabled) return undefined;
    let timer;
    let gone = false;
    refresh({ latest: false }).then((result) => {
      // The shared cache answered with an older copy: ask for the latest one, quietly.
      if (result?.isOld && !gone) timer = setTimeout(refresh, 1500);
    });
    return () => { gone = true; clearTimeout(timer); };
  }, [enabled, refresh]);

  return { data: data ?? fallback, loading: data === undefined && !settled, refresh };
};
