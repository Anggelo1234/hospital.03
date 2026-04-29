'use client'

import { motion, useAnimationFrame } from 'framer-motion'
import { HeartPulse, MapPinned, ShieldCheck, Stethoscope, Zap, Users, Building2, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'

interface MainMenuProps {
  onStartGame: () => void
}

interface Particle {
  id: number
  x: number
  y: number
  size: number
  speedX: number
  speedY: number
  opacity: number
}

function FloatingParticles() {
  const particles = useRef<Particle[]>(
    Array.from({ length: 28 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      speedX: (Math.random() - 0.5) * 0.015,
      speedY: -Math.random() * 0.02 - 0.005,
      opacity: Math.random() * 0.5 + 0.1,
    }))
  )
  const [, forceUpdate] = useState(0)

  useAnimationFrame(() => {
    particles.current = particles.current.map((p) => {
      let { x, y } = p
      x += p.speedX
      y += p.speedY
      if (y < -2) y = 102
      if (x < -2) x = 102
      if (x > 102) x = -2
      return { ...p, x, y }
    })
    forceUpdate((n) => n + 1)
  })

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.current.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full bg-cyan-400"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            filter: `blur(${p.size > 2.5 ? 1 : 0}px)`,
          }}
        />
      ))}
    </div>
  )
}

const STATS = [
  { icon: Building2, label: 'Áreas del hospital', value: '20+' },
  { icon: Users, label: 'NPCs interactivos', value: '6' },
  { icon: MapPinned, label: 'Rutas de evacuación', value: 'Marcadas' },
  { icon: Stethoscope, label: 'Pisos disponibles', value: '1' },
]

const FEATURES = [
  { icon: ShieldCheck, color: 'text-emerald-300', bg: 'bg-emerald-400/10 border-emerald-400/20', text: 'Simulacro de evacuación oficial' },
  { icon: MapPinned, color: 'text-cyan-300', bg: 'bg-cyan-400/10 border-cyan-400/20', text: 'Mapa interactivo del hospital' },
  { icon: Zap, color: 'text-amber-300', bg: 'bg-amber-400/10 border-amber-400/20', text: 'NPCs con diálogos informativos' },
]

export function MainMenu({ onStartGame }: MainMenuProps) {
  const [isHovering, setIsHovering] = useState(false)

  return (
    <div className="fixed inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#0f766e_0%,#082f49_30%,#020617_65%)] text-white">
      {/* Layered background effects */}
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(14,165,233,0.10),transparent_35%,rgba(15,23,42,0.4)_70%,rgba(2,6,23,0.85))]" />
      <div className="absolute left-[-12rem] top-[-12rem] h-96 w-96 rounded-full bg-cyan-500/8 blur-[80px]" />
      <div className="absolute bottom-[-14rem] right-[-8rem] h-[30rem] w-[30rem] rounded-full bg-teal-400/8 blur-[100px]" />
      <div className="absolute right-1/3 top-1/4 h-64 w-64 rounded-full bg-emerald-500/5 blur-[60px]" />

      {/* Animated grid lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(rgba(34,211,238,1) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <FloatingParticles />

      <div className="relative flex min-h-screen items-center justify-center px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-6xl"
        >
          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            {/* LEFT: Main hero panel */}
            <div className="rounded-[2.5rem] border border-white/10 bg-slate-950/55 p-8 shadow-2xl shadow-cyan-950/30 backdrop-blur-2xl lg:p-12">
              {/* Badge */}
              <motion.div
                className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1.5 text-sm font-medium text-cyan-100"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <HeartPulse className="h-4 w-4 animate-pulse text-cyan-300" />
                Simulador interactivo de evacuación
              </motion.div>

              {/* Title */}
              <motion.h1
                className="max-w-3xl bg-gradient-to-br from-white via-cyan-50 to-cyan-200 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl lg:text-7xl"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.25 }}
              >
                Hospital<br />Central
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                className="mt-5 max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
              >
                Explora un hospital universitario en 2D y aprende a navegar rutas de seguridad, zonas clave y puntos de encuentro.
              </motion.p>

              {/* Features pills */}
              <motion.div
                className="mt-6 flex flex-wrap gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
              >
                {FEATURES.map((f) => (
                  <div key={f.text} className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${f.bg}`}>
                    <f.icon className={`h-3.5 w-3.5 ${f.color}`} />
                    <span className="text-slate-200">{f.text}</span>
                  </div>
                ))}
              </motion.div>

              {/* Stats */}
              <motion.div
                className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65 }}
              >
                {STATS.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-white/8 bg-white/5 p-3 text-center">
                    <s.icon className="mx-auto mb-1.5 h-5 w-5 text-cyan-300" />
                    <div className="text-xl font-bold text-white">{s.value}</div>
                    <div className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-slate-400">{s.label}</div>
                  </div>
                ))}
              </motion.div>

              {/* CTA */}
              <motion.div
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <motion.button
                  id="start-game-btn"
                  onClick={onStartGame}
                  onHoverStart={() => setIsHovering(true)}
                  onHoverEnd={() => setIsHovering(false)}
                  className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 px-8 py-4 text-lg font-bold text-slate-950 shadow-lg shadow-cyan-500/40 transition-all"
                  whileHover={{ scale: 1.03, boxShadow: '0 0 40px rgba(34,211,238,0.5)' }}
                  whileTap={{ scale: 0.97 }}
                >
                  {/* Shimmer effect */}
                  <motion.div
                    className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
                    animate={isHovering ? { translateX: '200%' } : { translateX: '-100%' }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                  />
                  <HeartPulse className="h-5 w-5" />
                  Iniciar recorrido
                  <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </motion.button>

                <p className="text-sm text-slate-400">
                  Compatible con teclado y controles táctiles
                </p>
              </motion.div>
            </div>

            {/* RIGHT: Controls + info panel */}
            <motion.div
              className="flex flex-col gap-4"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
            >
              {/* Objective card */}
              <div className="rounded-[2rem] border border-emerald-400/20 bg-emerald-400/8 p-6 backdrop-blur-xl">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/15">
                    <ShieldCheck className="h-5 w-5 text-emerald-300" />
                  </div>
                  <h2 className="text-base font-bold text-white">Objetivo</h2>
                </div>
                <p className="text-sm leading-6 text-slate-300">
                  Aprende a ubicar rutas de evacuación, zonas de paso y puntos seguros. Habla con el personal del hospital para obtener orientación.
                </p>
              </div>

              {/* Controls card */}
              <div className="rounded-[2rem] border border-white/10 bg-slate-950/55 p-6 backdrop-blur-xl">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/15">
                    <MapPinned className="h-5 w-5 text-cyan-300" />
                  </div>
                  <h2 className="text-base font-bold text-white">Controles</h2>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {[
                    { key: 'WASD / ↑↓←→', desc: 'Mover' },
                    { key: 'E', desc: 'Interactuar' },
                    { key: 'Mapa', desc: 'Panel superior' },
                    { key: 'Táctil', desc: 'Joystick virtual' },
                  ].map((item) => (
                    <div key={item.key} className="rounded-xl border border-white/8 bg-white/5 p-3">
                      <kbd className="block text-xs font-bold text-cyan-300">{item.key}</kbd>
                      <span className="mt-1 block text-xs text-slate-400">{item.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tip card */}
              <div className="rounded-[2rem] border border-amber-400/15 bg-amber-400/5 p-5 backdrop-blur-xl">
                <div className="flex items-start gap-3">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <p className="text-sm leading-6 text-slate-300">
                    Sigue las <span className="font-semibold text-emerald-300">rutas verdes</span> y los letreros <span className="font-semibold text-red-300">EXIT</span> para ubicar las salidas de emergencia.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
