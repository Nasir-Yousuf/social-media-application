import React, { Suspense, lazy } from 'react';

const Racing3DScene = lazy(() => import('./three/Racing3DScene'));

export default function LazyRacing3DScene(props) {
  return (
    <Suspense
      fallback={
        <div className="w-full h-full min-h-[220px] rounded-2xl border border-slate-800 bg-slate-950 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <div className="w-6 h-6 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
          <span>Initializing 3D Circuit Engine...</span>
        </div>
      }
    >
      <Racing3DScene {...props} />
    </Suspense>
  );
}
