import { GAME_CONFIG, TILE_TYPES, TILE_COLORS } from '../config'
import { clonePlantaBajaMap } from './plantaBaja'
import type { MapTile } from './mapTile'

export type { MapTile } from './mapTile'

/** Bump when floor geometry changes (invalidates cached map). */
const PLAN_VERSION = 11

const floorMapCache = new Map<string, MapTile[][]>()

const createTile = (
  type: number,
  color: number,
  walkable: boolean,
  interactive: boolean,
  roomId?: string,
  roomType?: string
): MapTile => ({
  type,
  color,
  walkable,
  interactive,
  roomId,
  roomType,
})

export const generateFloorMap = (floor: number): MapTile[][] => {
  const cacheKey = `${floor}-v${PLAN_VERSION}`
  const cachedMap = floorMapCache.get(cacheKey)
  if (cachedMap) {
    return cachedMap
  }

  if (floor === 1) {
    const map = clonePlantaBajaMap()
    floorMapCache.set(cacheKey, map)
    return map
  }

  // Pisos adicionales — mapa vacío por ahora
  const { mapWidth, mapHeight } = GAME_CONFIG
  const map: MapTile[][] = Array.from({ length: mapHeight }, () =>
    Array.from({ length: mapWidth }, () =>
      createTile(TILE_TYPES.FLOOR, TILE_COLORS.floor, true, false)
    )
  )

  floorMapCache.set(cacheKey, map)
  return map
}

export const getSpawnPosition = (_floor: number): { x: number; y: number } => {
  // Center of the hospital content area (approximated from TMJ analysis)
  // The hospital content spans roughly tiles 40-210 in X and 40-90 in Y
  return { x: 120, y: 60 }
}
