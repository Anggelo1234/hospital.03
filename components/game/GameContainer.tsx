'use client'

import type * as Phaser from 'phaser'
import { motion, AnimatePresence } from 'framer-motion'
import { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { ArrowLeft, MonitorPlay, ShieldCheck } from 'lucide-react'
import { NPCData } from '@/game/config'
import { GameEvents, BaseFloorScene } from '@/game/scenes/BaseFloorScene'
import { MainMenu } from './MainMenu'
import { GameHUD } from './GameHUD'
import { DialogueBox } from './DialogueBox'
import { RoomNotification } from './RoomNotification'
import { MiniMap } from './MiniMap'
import { MobileControls } from './MobileControls'

interface GameState {
  isPlaying: boolean
  currentFloor: number
  currentRoom: string
  roomDescription: string
  showRoomNotification: boolean
  activeNPC: NPCData | null
  interactionHint: string | null
  playerTileX: number
  playerTileY: number
}

const INITIAL_GAME_STATE: GameState = {
  isPlaying: false,
  currentFloor: 1,
  currentRoom: 'Pasillo',
  roomDescription: 'Corredor principal (plano tipo evacuación).',
  showRoomNotification: false,
  activeNPC: null,
  interactionHint: null,
  playerTileX: 120,
  playerTileY: 60,
}

export function GameContainer() {
  const gameContainerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const roomNotificationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [isInitializingGame, setIsInitializingGame] = useState(false)
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE)
  const [isMapOpen, setIsMapOpen] = useState(false)

  const gameEvents = useMemo<GameEvents>(
    () => ({
      onDialogueStart: (npc: NPCData) => {
        setGameState((prev) => ({ ...prev, activeNPC: npc }))
      },
      onDialogueEnd: () => {
        setGameState((prev) => ({ ...prev, activeNPC: null }))
      },
      onRoomEnter: (roomName: string, description: string) => {
        if (roomNotificationTimeoutRef.current) {
          clearTimeout(roomNotificationTimeoutRef.current)
          roomNotificationTimeoutRef.current = null
        }
        setGameState((prev) => ({
          ...prev,
          currentRoom: roomName,
          roomDescription: description,
          showRoomNotification: true,
        }))
        roomNotificationTimeoutRef.current = setTimeout(() => {
          setGameState((prev) => ({ ...prev, showRoomNotification: false }))
          roomNotificationTimeoutRef.current = null
        }, 2500)
      },
      onFloorChange: (floor: number) => {
        setGameState((prev) => ({ ...prev, currentFloor: floor }))
      },
      onInteractionAvailable: (available: boolean, text?: string) => {
        setGameState((prev) => ({
          ...prev,
          interactionHint: available ? text || null : null,
        }))
      },
      onPlayerTileChange: (tileX: number, tileY: number) => {
        setGameState((prev) => ({
          ...prev,
          playerTileX: tileX,
          playerTileY: tileY,
        }))
      },
    }),
    []
  )

  const initGame = useCallback(async () => {
    if (!gameContainerRef.current || gameRef.current) return
    setIsInitializingGame(true)

    const { preloadPlantaBajaMap } = await import('@/game/data/plantaBaja')
    await preloadPlantaBajaMap()
    const { createGame } = await import('@/game/PhaserGame')
    gameRef.current = createGame(gameContainerRef.current, gameEvents)
    setTimeout(() => {
      setIsInitializingGame(false)
    }, 450)
  }, [gameEvents])

  const handleStartGame = useCallback(() => {
    setGameState({
      ...INITIAL_GAME_STATE,
      isPlaying: true,
    })
  }, [])

  const handleBackToMenu = useCallback(() => {
    if (roomNotificationTimeoutRef.current) {
      clearTimeout(roomNotificationTimeoutRef.current)
      roomNotificationTimeoutRef.current = null
    }
    if (gameRef.current) {
      gameRef.current.destroy(true)
      gameRef.current = null
    }
    setIsMapOpen(false)
    setIsInitializingGame(false)
    setGameState(INITIAL_GAME_STATE)
  }, [])

  useEffect(() => {
    if (gameState.isPlaying && isClient) {
      initGame()
    }

    return () => {
      if (roomNotificationTimeoutRef.current) {
        clearTimeout(roomNotificationTimeoutRef.current)
        roomNotificationTimeoutRef.current = null
      }
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [gameState.isPlaying, isClient, initGame])

  const handleDialogueClose = useCallback(() => {
    setGameState((prev) => ({ ...prev, activeNPC: null }))

    const activeScenes = gameRef.current?.scene.getScenes(true)
    if (activeScenes && activeScenes[0]) {
      const scene = activeScenes[0] as BaseFloorScene
      scene.endDialogue()
    }
  }, [])

  const handleMobileDirection = useCallback((direction: { x: number; y: number }) => {
    const activeScenes = gameRef.current?.scene.getScenes(true)
    if (activeScenes && activeScenes[0]) {
      const scene = activeScenes[0] as BaseFloorScene
      scene.setMobileDirection(direction.x, direction.y)
    }
  }, [])

  const handleMobileInteract = useCallback(() => {
    const activeScenes = gameRef.current?.scene.getScenes(true)
    if (activeScenes && activeScenes[0]) {
      const scene = activeScenes[0] as BaseFloorScene
      scene.triggerInteraction()
    }
  }, [])

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMapOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (!isClient) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[radial-gradient(circle_at_top,#0f766e_0%,#082f49_28%,#020617_68%)] px-6">
        <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 px-8 py-6 text-white shadow-2xl shadow-slate-950/50 backdrop-blur-xl">
          Cargando...
        </div>
      </div>
    )
  }

  if (!gameState.isPlaying) {
    return <MainMenu onStartGame={handleStartGame} />
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[radial-gradient(circle_at_top,#155e75_0%,#082f49_22%,#020617_65%)]">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(34,211,238,0.08),transparent_30%,rgba(15,23,42,0.24)_65%,rgba(2,6,23,0.8))]" />
      <div className="absolute left-[-10rem] top-[-10rem] h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
      <div className="absolute bottom-[-12rem] right-[-8rem] h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="absolute left-4 top-24 z-10 hidden w-64 rounded-[1.5rem] border border-white/10 bg-slate-950/55 p-4 text-white shadow-2xl shadow-slate-950/40 backdrop-blur-xl lg:block">
        <div className="flex items-center gap-2 text-cyan-200">
          <ShieldCheck className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-[0.22em]">Guia del recorrido</span>
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Revisa el HUD, consulta el mapa y sigue las rutas verdes para ubicar salidas y puntos clave.
        </p>
      </div>

      <div className="absolute right-4 top-24 z-10 hidden lg:block">
        <button
          type="button"
          onClick={handleBackToMenu}
          className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-sm font-semibold text-slate-100 shadow-xl shadow-slate-950/40 backdrop-blur-xl transition hover:bg-slate-900/70"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </button>
      </div>

      <div className="relative flex h-full w-full items-center justify-center px-3 py-3 sm:px-5 sm:py-5">
        <div className="relative h-full w-full rounded-[2rem] border border-white/10 bg-slate-950/35 shadow-2xl shadow-slate-950/50 backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 rounded-t-[2rem] bg-gradient-to-b from-slate-950/55 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 rounded-b-[2rem] bg-gradient-to-t from-slate-950/55 to-transparent" />
          <div
            ref={gameContainerRef}
            className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-[2rem]"
          />
        </div>
      </div>

      <AnimatePresence>
        {isInitializingGame && (
          <motion.div
            className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/55 px-6 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-md rounded-[1.75rem] border border-white/10 bg-slate-950/85 p-8 text-center shadow-2xl shadow-slate-950/50"
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, y: 8 }}
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-200">
                <MonitorPlay className="h-7 w-7" />
              </div>
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-300">
                Iniciando simulacion
              </div>
              <h3 className="mt-3 text-2xl font-bold text-white">Preparando entorno</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Cargando el escenario, la interfaz y los elementos interactivos del hospital.
              </p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <GameHUD
        currentFloor={gameState.currentFloor}
        currentRoom={gameState.currentRoom}
        playerTileX={gameState.playerTileX}
        playerTileY={gameState.playerTileY}
        interactionHint={gameState.interactionHint || undefined}
        onToggleMap={() => setIsMapOpen((v) => !v)}
        isMapOpen={isMapOpen}
      />

      {gameState.showRoomNotification && (
        <RoomNotification
          roomName={gameState.currentRoom}
          description={gameState.roomDescription}
        />
      )}

      {isMapOpen && (
        <MiniMap
          mode="full"
          floor={gameState.currentFloor}
          playerTileX={gameState.playerTileX}
          playerTileY={gameState.playerTileY}
          onClose={() => setIsMapOpen(false)}
        />
      )}

      {gameState.activeNPC && (
        <DialogueBox
          npc={gameState.activeNPC}
          onClose={handleDialogueClose}
        />
      )}

      <MobileControls
        onDirectionChange={handleMobileDirection}
        onInteract={handleMobileInteract}
      />

      <div className="absolute bottom-4 right-4 z-10 hidden rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-xs text-slate-300 shadow-xl shadow-slate-950/40 backdrop-blur-xl lg:block">
        Modo inmersivo activo
      </div>
    </div>
  )
}
