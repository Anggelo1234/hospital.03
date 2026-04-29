'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { NPCData } from '@/game/config'
import { ChevronRight, X } from 'lucide-react'

interface DialogueBoxProps {
  npc: NPCData | null
  onClose: () => void
}

const NPC_TYPE_LABELS: Record<string, string> = {
  receptionist: 'Recepcionista',
  doctor: 'Doctor/a',
  nurse: 'Enfermero/a',
  patient: 'Paciente',
  specialist: 'Especialista',
  administrator: 'Administración',
}

const NPC_TYPE_COLORS: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  receptionist: { bg: 'from-blue-500/20 to-blue-600/10', border: 'border-blue-400/30', text: 'text-blue-200', dot: 'bg-blue-400' },
  doctor: { bg: 'from-emerald-500/20 to-emerald-600/10', border: 'border-emerald-400/30', text: 'text-emerald-200', dot: 'bg-emerald-400' },
  nurse: { bg: 'from-pink-500/20 to-pink-600/10', border: 'border-pink-400/30', text: 'text-pink-200', dot: 'bg-pink-400' },
  patient: { bg: 'from-slate-500/20 to-slate-600/10', border: 'border-slate-400/30', text: 'text-slate-200', dot: 'bg-slate-400' },
  specialist: { bg: 'from-teal-500/20 to-teal-600/10', border: 'border-teal-400/30', text: 'text-teal-200', dot: 'bg-teal-400' },
  administrator: { bg: 'from-amber-500/20 to-amber-600/10', border: 'border-amber-400/30', text: 'text-amber-200', dot: 'bg-amber-400' },
}

function NPCAvatar({ npc }: { npc: NPCData }) {
  const r = (npc.color >> 16) & 255
  const g = (npc.color >> 8) & 255
  const b = npc.color & 255
  const initials = npc.name
    .split(/[\s\-–]+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/20 text-xl font-black text-slate-950 shadow-lg"
      style={{
        background: `linear-gradient(135deg, rgb(${r},${g},${b}), rgb(${Math.round(r * 0.65)},${Math.round(g * 0.65)},${Math.round(b * 0.65)}))`,
        boxShadow: `0 0 20px rgba(${r},${g},${b},0.4)`,
      }}
    >
      {initials || '?'}
      {/* Shine overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-2xl bg-white/20" />
    </div>
  )
}

export function DialogueBox({ npc, onClose }: DialogueBoxProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [displayedText, setDisplayedText] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const currentDialogue = npc?.dialogues[currentIndex] || ''
  const style = NPC_TYPE_COLORS[npc?.type ?? 'administrator'] ?? NPC_TYPE_COLORS.administrator

  // Typewriter effect
  useEffect(() => {
    if (!currentDialogue) return

    setDisplayedText('')
    setIsTyping(true)

    let index = 0
    const interval = setInterval(() => {
      if (index < currentDialogue.length) {
        setDisplayedText(currentDialogue.slice(0, index + 1))
        index++
      } else {
        setIsTyping(false)
        clearInterval(interval)
      }
    }, 22)

    return () => clearInterval(interval)
  }, [currentDialogue, currentIndex])

  // Reset on NPC change
  useEffect(() => {
    setCurrentIndex(0)
  }, [npc?.id])

  const handleAdvance = useCallback(() => {
    if (isTyping) {
      setDisplayedText(currentDialogue)
      setIsTyping(false)
      return
    }

    if (npc && currentIndex < npc.dialogues.length - 1) {
      setCurrentIndex((prev) => prev + 1)
    } else {
      onClose()
    }
  }, [isTyping, currentDialogue, npc, currentIndex, onClose])

  // Keyboard handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        handleAdvance()
      }
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleAdvance, onClose])

  if (!npc) return null

  const isLastDialogue = currentIndex === npc.dialogues.length - 1

  return (
    <AnimatePresence>
      <motion.div
        className="absolute inset-x-0 bottom-0 z-50 p-4 sm:p-6"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="mx-auto max-w-3xl">
          <motion.div
            className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/95 shadow-2xl shadow-slate-950/70 backdrop-blur-2xl"
            initial={{ scale: 0.97 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            {/* Top gradient bar */}
            <div className={`h-1 w-full bg-gradient-to-r ${style.bg.replace('from-', 'from-').replace('/20', '').replace('/10', '')}`}
              style={{ background: `linear-gradient(90deg, rgb(${(npc.color >> 16) & 255},${(npc.color >> 8) & 255},${npc.color & 255}), transparent)` }}
            />

            {/* NPC Header */}
            <div className={`flex items-center justify-between gap-4 border-b border-white/8 bg-gradient-to-r ${style.bg} px-6 py-4`}>
              <div className="flex items-center gap-4">
                <NPCAvatar npc={npc} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-[0.22em] ${style.text}`}>
                      {NPC_TYPE_LABELS[npc.type] ?? npc.type}
                    </span>
                  </div>
                  <h3 className="mt-0.5 text-lg font-bold text-white">{npc.name}</h3>
                </div>
              </div>

              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Dialogue Content */}
            <div className="min-h-28 px-6 py-5">
              <p className="text-base leading-8 text-slate-100 sm:text-[1.05rem]">
                {displayedText}
                {isTyping && (
                  <motion.span
                    className="ml-0.5 inline-block h-5 w-0.5 rounded-full bg-cyan-300"
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.45, repeat: Infinity }}
                  />
                )}
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/8 bg-white/2 px-6 py-4">
              {/* Progress dots */}
              <div className="flex items-center gap-1.5">
                {npc.dialogues.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === currentIndex ? 'w-5 bg-cyan-400' : i < currentIndex ? 'w-1.5 bg-slate-500' : 'w-1.5 bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <motion.button
                onClick={handleAdvance}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md shadow-cyan-500/30 transition hover:shadow-lg hover:shadow-cyan-500/40"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {isTyping ? (
                  'Mostrar todo'
                ) : isLastDialogue ? (
                  'Cerrar'
                ) : (
                  <>
                    Continuar
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
                <kbd className="rounded-lg bg-slate-950/20 px-1.5 py-0.5 text-[11px]">E</kbd>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
