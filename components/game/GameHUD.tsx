'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Crosshair, Map, MapPinned, Building2, Navigation, ChevronRight } from 'lucide-react'

interface GameHUDProps {
  currentFloor: number
  currentRoom: string
  playerTileX: number
  playerTileY: number
  interactionHint?: string
  onToggleMap?: () => void
  isMapOpen?: boolean
}

export function GameHUD({
  currentFloor,
  currentRoom,
  playerTileX,
  playerTileY,
  interactionHint,
  onToggleMap,
  isMapOpen,
}: GameHUDProps) {
  return (
    <>
      {/* TOP LEFT - Location panel */}
      <motion.div
        id="hud-location"
        className="absolute left-4 top-4 z-20 max-w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 shadow-xl shadow-slate-950/50 backdrop-blur-xl"
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-white/4 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">Hospital Central</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2 py-0.5">
            <span className="text-[10px] font-semibold text-cyan-300">Piso</span>
            <span className="text-sm font-extrabold text-cyan-300">{currentFloor}</span>
          </div>
        </div>

        {/* Room name */}
        <div className="p-4">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Área actual</span>
          <AnimatePresence mode="wait">
            <motion.p
              key={currentRoom}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-1 text-base font-bold text-white"
            >
              {currentRoom}
            </motion.p>
          </AnimatePresence>

          {/* Coordinates */}
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Crosshair className="h-3 w-3 text-cyan-500/70" />
            <span>
              {playerTileX}, {playerTileY}
            </span>
          </div>
        </div>
      </motion.div>

      {/* TOP RIGHT - Map panel */}
      <motion.div
        id="hud-map"
        className="absolute right-4 top-4 z-20 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-slate-950/80 shadow-xl shadow-slate-950/50 backdrop-blur-xl"
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/8 bg-white/4 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Navigation className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">Navegación</span>
          </div>
          <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(74,222,128,0.8)]" />
        </div>

        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">Evacuación</span>
              <span className="mt-0.5 block text-sm font-bold text-cyan-200">Plano activo</span>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-200">
              <MapPinned className="h-5 w-5" />
            </div>
          </div>

          {onToggleMap && (
            <motion.button
              id="toggle-map-btn"
              type="button"
              onClick={onToggleMap}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-md shadow-cyan-500/25 transition-all hover:shadow-lg hover:shadow-cyan-500/40"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              <Map className="h-4 w-4" />
              {isMapOpen ? 'Ocultar mapa' : 'Ver mapa'}
              <ChevronRight className={`h-4 w-4 transition-transform ${isMapOpen ? 'rotate-90' : ''}`} />
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* BOTTOM LEFT - Controls (desktop only) */}
      <motion.div
        id="hud-controls"
        className="absolute bottom-4 left-4 z-20 hidden rounded-2xl border border-white/8 bg-slate-950/75 p-4 shadow-lg shadow-slate-950/40 backdrop-blur-xl md:block"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <span className="mb-3 block text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">Controles</span>
        <div className="flex flex-col gap-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <kbd className="rounded-lg border border-white/10 bg-slate-800 px-2 py-1 font-mono text-[11px] text-white shadow">WASD</kbd>
            <span className="text-slate-400">Mover</span>
          </div>
          <div className="flex items-center gap-2.5">
            <kbd className="rounded-lg border border-white/10 bg-slate-800 px-2 py-1 font-mono text-[11px] text-white shadow">E</kbd>
            <span className="text-slate-400">Interactuar</span>
          </div>
          <div className="flex items-center gap-2.5">
            <kbd className="rounded-lg border border-white/10 bg-slate-800 px-2 py-1 font-mono text-[11px] text-white shadow">ESC</kbd>
            <span className="text-slate-400">Cerrar mapa</span>
          </div>
        </div>
      </motion.div>

      {/* BOTTOM CENTER - Interaction hint */}
      <AnimatePresence>
        {interactionHint && (
          <motion.div
            id="hud-interaction-hint"
            className="absolute bottom-6 left-1/2 z-20 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-cyan-400/30 bg-slate-950/90 px-5 py-3 shadow-2xl shadow-cyan-950/40 backdrop-blur-xl">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500 text-xs font-extrabold text-slate-950 shadow-md shadow-cyan-500/40">
                E
              </div>
              <p className="text-sm font-semibold text-white">{interactionHint}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
