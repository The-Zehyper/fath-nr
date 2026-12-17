'use client';

import dynamic from 'next/dynamic';

// Canvas/WebGL is intentionally client-only to avoid server-side WebGL access.
export const SceneShell = dynamic(
  () => import('@/components/SceneShell').then((module) => module.SceneShell),
  { ssr: false, loading: () => <div className="scene-shell" aria-hidden="true" /> },
);
