import { lazy } from 'react';

const learn = () => import('./pages/Learn');
const story = () => import('./pages/Story');
const bible = () => import('./pages/Bible');
const promise = () => import('./pages/Promise');

export const LearnPage = lazy(learn);
export const StoryPage = lazy(story);
export const BiblePage = lazy(bible);
export const PromisePage = lazy(promise);

/** Downloads these pages while the visitor is reading, unless they are saving data. Returns a cancel function. */
export const preloadPagesWhenIdle = () => {
  if (navigator.connection?.saveData) return undefined;
  const load = () => [bible, learn, story].forEach((page) => page().catch(() => {})); // retried when opened
  const id = setTimeout(() => (window.requestIdleCallback || setTimeout)(load), 2500);
  return () => clearTimeout(id);
};
