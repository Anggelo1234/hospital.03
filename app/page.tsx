'use client'

import dynamic from 'next/dynamic'

// Dynamic import to avoid SSR issues with Phaser
const GameContainer = dynamic(
  () => import('@/components/game/GameContainer').then(mod => ({ default: mod.GameContainer })),
  { 
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen items-center justify-center bg-[radial-gradient(circle_at_top,#0f766e_0%,#082f49_28%,#020617_68%)] px-6">
        <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/60 p-8 text-center shadow-2xl shadow-slate-950/50 backdrop-blur-xl">
          <div className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-cyan-300">Preparando experiencia</div>
          <div className="mb-4 text-4xl font-bold text-white">Hospital Central</div>
          <div className="text-slate-300">Cargando juego...</div>
        </div>
      </div>
    )
  }
)

export default function Page() {
  return <GameContainer />
}
