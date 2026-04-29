'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, DoorOpen, Stethoscope, FlaskConical, Coffee, ShieldAlert } from 'lucide-react'

interface RoomNotificationProps {
  roomName: string
  description: string
}

function getRoomIcon(name: string) {
  const n = name.toLowerCase()
  if (n.includes('salida') || n.includes('exit')) return { Icon: DoorOpen, color: 'text-emerald-300', bg: 'bg-emerald-500/15 border-emerald-500/30' }
  if (n.includes('consul') || n.includes('medic')) return { Icon: Stethoscope, color: 'text-cyan-300', bg: 'bg-cyan-500/15 border-cyan-500/30' }
  if (n.includes('labora') || n.includes('patolog')) return { Icon: FlaskConical, color: 'text-purple-300', bg: 'bg-purple-500/15 border-purple-500/30' }
  if (n.includes('cafet') || n.includes('comedor')) return { Icon: Coffee, color: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-500/30' }
  if (n.includes('emergencia') || n.includes('urgencia')) return { Icon: ShieldAlert, color: 'text-red-300', bg: 'bg-red-500/15 border-red-500/30' }
  return { Icon: MapPin, color: 'text-slate-300', bg: 'bg-slate-500/15 border-slate-500/30' }
}

export function RoomNotification({ roomName, description }: RoomNotificationProps) {
  const [isVisible, setIsVisible] = useState(true)
  const { Icon, color, bg } = getRoomIcon(roomName)

  useEffect(() => {
    setIsVisible(true)
    const timer = setTimeout(() => {
      setIsVisible(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [roomName])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="absolute left-1/2 top-20 z-40 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2"
          initial={{ opacity: 0, y: -16, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="overflow-hidden rounded-2xl border border-white/12 bg-slate-950/90 shadow-2xl shadow-slate-950/60 backdrop-blur-2xl">
            {/* Top accent bar */}
            <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
            
            <div className="flex items-start gap-4 px-5 py-4">
              {/* Icon */}
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${bg}`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="mb-0.5 flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-400">Nueva zona</span>
                </div>
                <h4 className="truncate text-base font-bold text-white">{roomName}</h4>
                <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-400">{description}</p>
              </div>
            </div>

            {/* Progress bar */}
            <motion.div
              className="h-0.5 bg-gradient-to-r from-cyan-500 to-teal-500"
              initial={{ scaleX: 1, originX: 0 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3, ease: 'linear' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
