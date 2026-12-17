'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

type SceneShellProps = {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  fallback?: ReactNode;
};

/**
 * Mounts WebGL only when the section approaches the viewport.
 * An off-screen canvas is paused instead of burning a continuous render loop.
 */
export function SceneShell({ children, className = '', interactive = false, fallback }: SceneShellProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const sceneFallback = fallback ?? (
    <div className="scene-fallback-mark" aria-hidden="true">
      <span>AN</span>
      <i className="scene-fallback-ring scene-fallback-ring-a" />
      <i className="scene-fallback-ring scene-fallback-ring-b" />
    </div>
  );

  useEffect(() => {
    const compactMedia = window.matchMedia('(max-width: 760px)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateEnvironment = () => {
      setCompact(compactMedia.matches || motionMedia.matches);
      setReduceMotion(motionMedia.matches);
    };
    updateEnvironment();
    compactMedia.addEventListener?.('change', updateEnvironment);
    motionMedia.addEventListener?.('change', updateEnvironment);

    const node = hostRef.current;
    if (!node) return () => {
      compactMedia.removeEventListener?.('change', updateEnvironment);
      motionMedia.removeEventListener?.('change', updateEnvironment);
    };

    if (!('IntersectionObserver' in window)) {
      setHasEntered(true);
      setInView(true);
      return () => {
        compactMedia.removeEventListener?.('change', updateEnvironment);
        motionMedia.removeEventListener?.('change', updateEnvironment);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setHasEntered(true);
      },
      { rootMargin: '240px 0px', threshold: 0.01 },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      compactMedia.removeEventListener?.('change', updateEnvironment);
      motionMedia.removeEventListener?.('change', updateEnvironment);
    };
  }, []);

  return (
    <div ref={hostRef} className={`scene-shell ${className}`} aria-hidden="true">
      {hasEntered ? (
        <Canvas
          dpr={compact ? 1 : [1, 1.5]}
          frameloop={inView ? (reduceMotion ? 'demand' : 'always') : 'never'}
          camera={{ position: [0, 0, 7], fov: 42 }}
          gl={{ alpha: true, antialias: !compact, powerPreference: 'low-power', stencil: false, depth: true }}
          style={{ background: 'transparent', pointerEvents: interactive ? 'auto' : 'none' }}
          fallback={sceneFallback}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      ) : (
        <div className="scene-placeholder">{sceneFallback}</div>
      )}
    </div>
  );
}
