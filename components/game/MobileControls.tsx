'use client'

import { useCallback, useRef, useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface MobileControlsProps {
  onDirectionChange: (direction: { x: number; y: number }) => void
  onInteract: () => void
}

export function MobileControls({ onDirectionChange, onInteract }: MobileControlsProps) {
  const joystickRef = useRef<HTMLDivElement>(null)
  const knobRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)
  const startPos = useRef({ x: 0, y: 0 })
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 })
  const [isActive, setIsActive] = useState(false)
  const [interactPulse, setInteractPulse] = useState(false)

  const RADIUS = 44

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!joystickRef.current || !isDragging.current) return

      const dx = clientX - startPos.current.x
      const dy = clientY - startPos.current.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      const capped = Math.min(dist, RADIUS)
      const angle = Math.atan2(dy, dx)

      const ox = Math.cos(angle) * capped
      const oy = Math.sin(angle) * capped
      setKnobOffset({ x: ox, y: oy })

      const nx = Math.cos(angle) * (capped / RADIUS)
      const ny = Math.sin(angle) * (capped / RADIUS)
      onDirectionChange({ x: nx, y: ny })
    },
    [onDirectionChange]
  )

  const handleStart = useCallback(
    (clientX: number, clientY: number) => {
      isDragging.current = true
      startPos.current = { x: clientX, y: clientY }
      setIsActive(true)
    },
    []
  )

  const handleEnd = useCallback(() => {
    isDragging.current = false
    setKnobOffset({ x: 0, y: 0 })
    setIsActive(false)
    onDirectionChange({ x: 0, y: 0 })
  }, [onDirectionChange])

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) handleMove(t.clientX, t.clientY)
    }
    const onMouseUp = () => handleEnd()
    const onTouchEnd = () => handleEnd()

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('touchend', onTouchEnd)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [handleMove, handleEnd])

  const handleInteractPress = useCallback(() => {
    setInteractPulse(true)
    setTimeout(() => setInteractPulse(false), 200)
    onInteract()
  }, [onInteract])

  return (
    <motion.div
      className="absolute bottom-6 left-1/2 z-30 -translate-x-1/2 md:hidden"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex items-end gap-8 rounded-[2rem] border border-white/10 bg-slate-950/75 px-6 py-5 shadow-2xl shadow-slate-950/50 backdrop-blur-2xl">
        {/* Joystick */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">Mover</span>
          <div
            ref={joystickRef}
            className="relative flex items-center justify-center"
            style={{ width: RADIUS * 2 + 20, height: RADIUS * 2 + 20 }}
            onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
            onTouchStart={(e) => {
              const t = e.touches[0]
              if (t) handleStart(t.clientX, t.clientY)
            }}
          >
            {/* Base ring */}
            <div
              className={`absolute inset-0 rounded-full border-2 transition-colors duration-200 ${
                isActive ? 'border-cyan-400/60 bg-cyan-400/8' : 'border-white/10 bg-white/5'
              }`}
            />

            {/* Direction indicators */}
            {(['N', 'E', 'S', 'W'] as const).map((dir) => {
              const positions: Record<string, { top?: string; bottom?: string; left?: string; right?: string }> = {
                N: { top: '8px', left: '50%' },
                S: { bottom: '8px', left: '50%' },
                W: { left: '8px', top: '50%' },
                E: { right: '8px', top: '50%' },
              }
              const arrows: Record<string, string> = { N: '▲', E: '▶', S: '▼', W: '◀' }
              return (
                <div
                  key={dir}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-[8px] text-slate-600"
                  style={positions[dir]}
                >
                  {arrows[dir]}
                </div>
              )
            })}

            {/* Knob */}
            <motion.div
              className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-full border shadow-xl transition-colors duration-150 ${
                isActive
                  ? 'border-cyan-400/40 bg-gradient-to-br from-cyan-400 to-teal-500 shadow-cyan-500/40'
                  : 'border-white/20 bg-gradient-to-br from-slate-600 to-slate-700 shadow-slate-900/60'
              }`}
              style={{
                transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
              }}
              animate={isActive ? { scale: 0.92 } : { scale: 1 }}
              transition={{ duration: 0.1 }}
            >
              <div className="h-2 w-2 rounded-full bg-white/60" />
            </motion.div>
          </div>
        </div>

        {/* Interact button */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">Acción</span>
          <motion.button
            className={`relative flex h-16 w-16 items-center justify-center rounded-full border-2 text-xl font-extrabold shadow-xl transition-all select-none touch-manipulation ${
              interactPulse
                ? 'border-cyan-300 bg-cyan-300 text-slate-950 shadow-cyan-400/60'
                : 'border-cyan-500/60 bg-gradient-to-br from-cyan-500 to-teal-500 text-slate-950 shadow-cyan-500/40'
            }`}
            onTouchStart={(e) => {
              e.preventDefault()
              handleInteractPress()
            }}
            onMouseDown={handleInteractPress}
            whileTap={{ scale: 0.88 }}
          >
            {/* Pulse ring */}
            {!interactPulse && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-cyan-400/40"
                animate={{ scale: [1, 1.3], opacity: [0.6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
              />
            )}
            E
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
