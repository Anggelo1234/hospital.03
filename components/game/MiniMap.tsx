'use client'

import { useEffect, useId, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { MapPinned, ShieldCheck, X } from 'lucide-react'
import { GAME_CONFIG, TILE_TYPES } from '@/game/config'
import { generateFloorMap, type MapTile } from '@/game/data/maps'
import { getFloorRooms } from '@/game/data/rooms'
import { mixHex } from '@/game/map-renderer'

interface MiniMapProps {
  floor: number
  playerTileX: number
  playerTileY: number
  mode?: 'mini' | 'full'
  onClose?: () => void
}

interface ImageBounds {
  minX: number
  minY: number
  width: number
  height: number
  imageWidth: number
  imageHeight: number
}

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`

const MAP_LEGEND = [
  { label: 'Tu ubicacion', color: 'bg-sky-400', detail: 'Posicion actual en el plano' },
  { label: 'Ruta de evacuacion', color: 'bg-emerald-500', detail: 'Camino sugerido de salida' },
  { label: 'Salida', color: 'bg-rose-400', detail: 'Punto de salida senalizado' },
  { label: 'Zona interactiva', color: 'bg-amber-400', detail: 'Elemento o area con contexto' },
]

function tilePaint(tile: MapTile, x: number, y: number): {
  fill: string
  stroke: string
  strokeWidth: number
  className?: string
} {
  if (tile.exactColor) {
    return {
      fill: hex(tile.color),
      stroke: 'rgba(15, 23, 42, 0.08)',
      strokeWidth: 0.2,
    }
  }

  const checker = ((x + y) & 1) * 0.022

  if (!tile.walkable) {
    return {
      fill: hex(mixHex(tile.color, 0x020617, 0.58)),
      stroke: hex(mixHex(tile.color, 0x000000, 0.4)),
      strokeWidth: 0.55,
    }
  }

  switch (tile.type) {
    case TILE_TYPES.MEETING_POINT:
      return {
        fill: hex(mixHex(0x166534, 0x052e16, 0.15)),
        stroke: 'rgba(187, 247, 208, 0.5)',
        strokeWidth: 0.65,
      }
    case TILE_TYPES.NPC_SPAWN:
      return {
        fill: hex(mixHex(tile.color, 0x1e40af, 0.25)),
        stroke: 'rgba(255,255,255,0.35)',
        strokeWidth: 0.5,
      }
    case TILE_TYPES.DOOR:
      return {
        fill: hex(mixHex(0xa16207, 0x451a03, 0.35)),
        stroke: '#292524',
        strokeWidth: 0.65,
      }
    case TILE_TYPES.EVAC_ROUTE:
      return {
        fill: hex(mixHex(0x22c55e, 0x052e16, 0.2)),
        stroke: 'rgba(255,255,255,0.18)',
        strokeWidth: 0.45,
      }
    case TILE_TYPES.EXIT_SIGN:
      return {
        fill: hex(mixHex(0x16a34a, 0x052e16, 0.15)),
        stroke: '#fecaca',
        strokeWidth: 0.5,
      }
    case TILE_TYPES.INTERACTIVE:
      return {
        fill: hex(mixHex(tile.color, 0xffffff, checker)),
        stroke: 'rgba(217, 119, 6, 0.85)',
        strokeWidth: 0.7,
      }
    default:
      return {
        fill: hex(mixHex(tile.color, 0xffffff, checker)),
        stroke: 'rgba(15, 23, 42, 0.1)',
        strokeWidth: 0.4,
      }
  }
}

export function MiniMap({
  floor,
  playerTileX,
  playerTileY,
  mode = 'mini',
  onClose,
}: MiniMapProps) {
  const uid = useId().replace(/:/g, '')
  const evacPatternId = `evac-${uid}`
  const labelGlowId = `labelGlow-${uid}`

  const map = useMemo(() => generateFloorMap(floor), [floor])
  const mapHeight = map.length
  const mapWidth = map[0]?.length ?? GAME_CONFIG.mapWidth
  const floorRooms = useMemo(() => getFloorRooms(floor), [floor])
  const [floorPlanBounds, setFloorPlanBounds] = useState<ImageBounds | null>(null)

  useEffect(() => {
    let cancelled = false

    if (floor !== 1) {
      setFloorPlanBounds(null)
      return
    }

    const image = new Image()
    image.onload = () => {
      if (cancelled) return

      const imageWidth = image.naturalWidth
      const imageHeight = image.naturalHeight
      const canvas = document.createElement('canvas')
      canvas.width = imageWidth
      canvas.height = imageHeight
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        setFloorPlanBounds(null)
        return
      }

      ctx.drawImage(image, 0, 0)
      const pixelData = ctx.getImageData(0, 0, imageWidth, imageHeight).data
      const sample = (x: number, y: number) => {
        const clampedX = Math.max(0, Math.min(imageWidth - 1, x))
        const clampedY = Math.max(0, Math.min(imageHeight - 1, y))
        const index = (clampedY * imageWidth + clampedX) * 4
        return {
          r: pixelData[index] ?? 0,
          g: pixelData[index + 1] ?? 0,
          b: pixelData[index + 2] ?? 0,
        }
      }

      const corners = [
        sample(8, 8),
        sample(imageWidth - 9, 8),
        sample(8, imageHeight - 9),
        sample(imageWidth - 9, imageHeight - 9),
      ]
      const background = corners.reduce(
        (acc, pixel) => ({
          r: acc.r + pixel.r / corners.length,
          g: acc.g + pixel.g / corners.length,
          b: acc.b + pixel.b / corners.length,
        }),
        { r: 0, g: 0, b: 0 }
      )

      let minX = imageWidth
      let minY = imageHeight
      let maxX = -1
      let maxY = -1

      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          const index = (y * imageWidth + x) * 4
          const delta =
            Math.abs((pixelData[index] ?? 0) - background.r) +
            Math.abs((pixelData[index + 1] ?? 0) - background.g) +
            Math.abs((pixelData[index + 2] ?? 0) - background.b)

          if (delta < 36) continue

          if (x < minX) minX = x
          if (y < minY) minY = y
          if (x > maxX) maxX = x
          if (y > maxY) maxY = y
        }
      }

      if (maxX < minX || maxY < minY) {
        setFloorPlanBounds(null)
        return
      }

      setFloorPlanBounds({
        minX,
        minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1,
        imageWidth,
        imageHeight,
      })
    }

    image.onerror = () => {
      if (!cancelled) {
        setFloorPlanBounds(null)
      }
    }

    image.src = '/maps/MAPA_FINAL2.png'

    return () => {
      cancelled = true
    }
  }, [floor])

  const useFloorPlanImage = floor === 1 && floorPlanBounds !== null

  const isFull = mode === 'full'
  const scale = useFloorPlanImage
    ? 1
    : isFull
      ? Math.max(2, Math.floor(Math.min(980 / mapWidth, 560 / mapHeight)))
      : 4
  const imageScale = useFloorPlanImage
    ? isFull
      ? Math.min(1200 / floorPlanBounds.imageWidth, 780 / floorPlanBounds.imageHeight)
      : Math.min(480 / floorPlanBounds.imageWidth, 320 / floorPlanBounds.imageHeight)
    : 1
  const width = useFloorPlanImage ? floorPlanBounds.imageWidth * imageScale : mapWidth * scale
  const height = useFloorPlanImage ? floorPlanBounds.imageHeight * imageScale : mapHeight * scale
  const playerLeft = useFloorPlanImage
    ? ((floorPlanBounds.minX + ((playerTileX + 0.5) * floorPlanBounds.width) / mapWidth) /
        floorPlanBounds.imageWidth) *
      width
    : playerTileX * scale
  const playerTop = useFloorPlanImage
    ? ((floorPlanBounds.minY + ((playerTileY + 0.5) * floorPlanBounds.height) / mapHeight) /
        floorPlanBounds.imageHeight) *
      height
    : playerTileY * scale

  const wrapLabel = (text: string, maxCharsPerLine: number, maxLines: number) => {
    const words = text.split(' ').filter(Boolean)
    if (words.length === 0) return [text]

    const lines: string[] = []
    let current = ''

    for (const w of words) {
      if (current.length === 0) {
        current = w
        continue
      }

      if (current.length + 1 + w.length <= maxCharsPerLine) {
        current = `${current} ${w}`
      } else {
        lines.push(current)
        current = w
      }
    }

    if (current) lines.push(current)
    return lines.slice(0, maxLines)
  }

  return (
    <motion.div
      className={
        isFull
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm'
          : 'absolute bottom-4 right-4 z-20 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/85 p-2 shadow-2xl shadow-slate-950/40 backdrop-blur-xl'
      }
      initial={{ opacity: 0, scale: isFull ? 1 : 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: isFull ? 0 : 0.3 }}
    >
      {isFull && (
        <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      )}

      <div
        className={
          isFull
            ? 'relative grid max-h-[92vh] w-full max-w-7xl gap-5 overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/90 p-5 shadow-2xl shadow-slate-950/60 ring-1 ring-white/5 lg:grid-cols-[minmax(0,1fr)_20rem]'
            : 'rounded-[1.25rem] border border-white/8 bg-slate-950/90 p-2'
        }
        onClick={isFull ? (e) => e.stopPropagation() : undefined}
      >
        <div className={isFull ? 'min-w-0' : undefined}>
          {isFull ? (
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">
                  <MapPinned className="h-3.5 w-3.5" />
                  Navegacion del edificio
                </div>
                <h2 className="mt-3 text-2xl font-bold text-white">Plano general del hospital</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Revisa tu posicion actual, rutas de evacuacion y zonas relevantes del piso {floor}.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="mb-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-2.5 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-950">
              Plano rapido
            </div>
          )}

          <div
            className={
              isFull
                ? 'relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-900/95 p-3 shadow-inner shadow-black/20'
                : 'relative overflow-auto rounded-[1.5rem] border border-white/10 bg-slate-900/95 p-3 shadow-inner shadow-black/20'
            }
          >
            {isFull && (
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                  Usted esta aqui
                </div>
                <div className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                  Piso {floor}
                </div>
              </div>
            )}

            <div className="relative" style={{ width, height }}>
              {useFloorPlanImage ? (
                <img
                  src="/maps/MAPA_FINAL2.png"
                  alt="Plano del hospital"
                  width={width}
                  height={height}
                  className="overflow-hidden rounded-xl ring-1 ring-slate-700/80"
                  style={{ width, height }}
                />
              ) : (
                <svg
                  width={width}
                  height={height}
                  className="overflow-hidden rounded-xl ring-1 ring-slate-700/80"
                >
                <defs>
                  <pattern
                    id={evacPatternId}
                    patternUnits="userSpaceOnUse"
                    width={scale}
                    height={scale}
                  >
                    <rect width={scale} height={scale} fill="rgba(21, 128, 61, 0.35)" />
                    <path
                      d={`M0 ${scale * 0.35} L${scale * 0.35} 0 M${scale * 0.65} ${scale} L${scale} ${scale * 0.35}`}
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth={Math.max(0.5, scale * 0.06)}
                    />
                  </pattern>
                  <filter id={labelGlowId} x="-40%" y="-40%" width="180%" height="180%">
                    <feMorphology in="SourceAlpha" operator="dilate" radius="1.2" result="stroke" />
                    <feFlood floodColor="#f8fafc" floodOpacity="0.95" result="flood" />
                    <feComposite in="flood" in2="stroke" operator="in" result="outline" />
                    <feMerge>
                      <feMergeNode in="outline" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <rect x={0} y={0} width={width} height={height} fill="#020617" />

                {map.map((row, y) =>
                  row.map((tile, x) => {
                    const px = x * scale
                    const py = y * scale
                    const paint = tilePaint(tile, x, y)
                    const showRouteMarker = tile.type === TILE_TYPES.EVAC_ROUTE && (x + y) % 6 === 0
                    const showExitMarker = tile.type === TILE_TYPES.EXIT_SIGN

                    return (
                      <g key={`${x}-${y}`}>
                        <rect
                          x={px}
                          y={py}
                          width={scale}
                          height={scale}
                          fill={paint.fill}
                          stroke={paint.stroke}
                          strokeWidth={paint.strokeWidth}
                        />
                        {tile.type === TILE_TYPES.EVAC_ROUTE && (
                          <rect
                            x={px}
                            y={py}
                            width={scale}
                            height={scale}
                            fill={`url(#${evacPatternId})`}
                            opacity={0.45}
                            pointerEvents="none"
                          />
                        )}
                        {showRouteMarker && (
                          <text
                            x={px + scale / 2}
                            y={py + scale / 2 + (isFull ? 3 : 1)}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize={isFull ? 9 : 6}
                            fill="#bbf7d0"
                            opacity={0.9}
                            style={{ textShadow: '0 0 2px #052e16' }}
                          >
                            →
                          </text>
                        )}
                        {showExitMarker && (
                          <text
                            x={px + scale / 2}
                            y={py + scale / 2 + (isFull ? 2 : 1)}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize={isFull ? 8 : 5}
                            fontWeight={700}
                            fill="#fff1f2"
                          >
                            EXIT
                          </text>
                        )}
                      </g>
                    )
                  })
                )}

                {floor !== 1
                  ? floorRooms.map((room) => (
                  <g key={room.id}>
                    <rect
                      x={room.x * scale}
                      y={room.y * scale}
                      width={room.width * scale}
                      height={room.height * scale}
                      fill="none"
                      stroke="rgba(15, 23, 42, 0.45)"
                      strokeWidth={isFull ? 1.5 : 1}
                      rx={isFull ? 2 : 0}
                    />
                    {(() => {
                      const cx = (room.x + room.width / 2) * scale
                      const cy = (room.y + room.height / 2) * scale
                      if (isFull && (room.width < 6 || room.height < 4)) {
                        return null
                      }

                      const maxCharsPerLine = isFull ? 12 : 10
                      const lines = wrapLabel(room.name, maxCharsPerLine, isFull ? 2 : 2)
                      const maxLineLen = Math.max(...lines.map((l) => l.length), 1)

                      const maxPxWidth = room.width * scale * 0.88
                      const maxPxHeight = room.height * scale * 0.88
                      const fontSizeByWidth = maxPxWidth / (maxLineLen * 0.58)
                      const fontSizeByHeight = maxPxHeight / (lines.length * 1.15)
                      const fontSize = isFull
                        ? Math.max(6, Math.min(9, fontSizeByWidth, fontSizeByHeight))
                        : Math.max(5, Math.min(7, fontSizeByWidth, fontSizeByHeight))

                      return (
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={fontSize}
                          fontWeight={600}
                          fill="#0f172a"
                          filter={isFull ? `url(#${labelGlowId})` : undefined}
                          style={{
                            fontFamily: 'system-ui, Segoe UI, sans-serif',
                            letterSpacing: isFull ? '0.02em' : undefined,
                          }}
                        >
                          {lines.map((l, idx) => (
                            <tspan key={idx} x={cx} dy={idx === 0 ? 0 : fontSize * 1.08}>
                              {l}
                            </tspan>
                          ))}
                        </text>
                      )
                    })()}
                  </g>
                ))
                  : null}
                </svg>
              )}

              <motion.div
                className={
                  isFull
                    ? 'absolute h-4 w-4 rounded-full border-2 border-white bg-sky-500 shadow-lg'
                    : 'absolute h-2.5 w-2.5 rounded-full border border-white/90 bg-sky-500 shadow-md'
                }
                style={{
                  left: playerLeft - (isFull ? 8 : 4),
                  top: playerTop - (isFull ? 8 : 4),
                  boxShadow: isFull
                    ? '0 0 14px 5px rgba(56, 189, 248, 0.55)'
                    : '0 0 8px 3px rgba(56, 189, 248, 0.45)',
                }}
                animate={{
                  scale: isFull ? [1, 1.2, 1] : [1, 1.15, 1],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                }}
              />

              {isFull && (
                <div
                  className="pointer-events-none absolute rounded-lg border border-sky-400/40 bg-sky-950/90 px-3 py-1.5 text-xs font-semibold text-sky-100 shadow-lg backdrop-blur-sm"
                  style={{
                    left: Math.min(playerLeft + 12, width - 124),
                    top: Math.max(playerTop - 32, 6),
                  }}
                >
                  TU UBICACION
                </div>
              )}
            </div>

            <div
              className={
                isFull ? 'mt-3 text-center text-sm text-slate-400' : 'mt-2 text-center text-[11px] text-slate-500'
              }
            >
              Plano del edificio - Piso {floor}
            </div>
          </div>
        </div>

        {isFull && (
          <aside className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <h3 className="text-sm font-semibold">Guia visual</h3>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Usa esta referencia para entender rapidamente el plano y tomar decisiones de movimiento.
            </p>

            <div className="mt-4 space-y-3">
              {MAP_LEGEND.map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/8 bg-slate-900/60 p-3">
                  <div className="flex items-center gap-3">
                    <span className={`h-3 w-3 rounded-full ${item.color}`} />
                    <span className="text-sm font-medium text-white">{item.label}</span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-400">{item.detail}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-cyan-400/15 bg-cyan-400/10 p-4">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">Orientacion</div>
              <p className="mt-2 text-sm leading-6 text-slate-200">
                Si buscas una salida, sigue las rutas verdes y verifica el letrero <span className="font-semibold text-white">EXIT</span> mas cercano.
              </p>
            </div>
          </aside>
        )}
      </div>
    </motion.div>
  )
}
