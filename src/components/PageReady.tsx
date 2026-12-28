import { useEffect } from 'react';
import { signalAppReady } from '../lib/swordIntro';

/**
 * Lets the sword-pull intro know the page can be revealed. Put it beside a
 * lazy page inside the same Suspense: it only mounts once that page's code has
 * arrived. The agent select signals this itself, once its images have loaded.
 */
export const PageReady = () => {
  useEffect(signalAppReady, []);
  return null;
};
