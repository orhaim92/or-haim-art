'use client';

import { useSyncExternalStore } from 'react';

/** Fired on window when the visitor changes something in the accessibility menu. */
export const A11Y_EVENT = 'oh-a11y';
const QUERY = '(prefers-reduced-motion: reduce)';

/** True when nothing should move by itself: asked for on the device, or in the site's accessibility menu. */
export const isCalm = () => document.documentElement.dataset.motion === 'off' || window.matchMedia(QUERY).matches;

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', onChange);
  window.addEventListener(A11Y_EVENT, onChange);
  return () => {
    mq.removeEventListener('change', onChange);
    window.removeEventListener(A11Y_EVENT, onChange);
  };
}

export const useCalm = () => useSyncExternalStore(subscribe, isCalm, () => false);
