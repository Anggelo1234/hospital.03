import type { MapTile } from './mapTile'
import { SCALED_MAP_DATA, SCALED_MAP_WIDTH, SCALED_MAP_HEIGHT } from './scaledMapData'
import { WALL_COLLISION } from './wallCollision'

export const ROOM_LABELS: Record<string, string> = {
  recovery: 'Recuperación',
  pathology: 'Anatomía Patológica',
  cafeteria: 'Cafetería',
  evac: 'Ruta de Evacuación',
  lobby: 'Lobby Planta Baja',
  medical_room: 'Oficina / Nutrición',
  corridor: 'Corredor',
}

/** GID → tile info. Aligned with MAPA_COLOR.tmj tile IDs. */
const tileInfo: Record<number, MapTile> = {
  0:  { type: 1, color: 0xF0EBE0, walkable: false, interactive: false },
  13: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
  14: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
  15: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
  17: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
  18: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
  19: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
  20: { type: 0, color: 0xE6A0AA, walkable: true, interactive: false, roomType: 'pathology' },
  21: { type: 0, color: 0x9678B4, walkable: true, interactive: false, roomType: 'pathology' },
  22: { type: 0, color: 0x648CC8, walkable: true, interactive: false, roomType: 'medical_room' },
  23: { type: 0, color: 0xDCB964, walkable: true, interactive: false, roomType: 'recovery' },
  24: { type: 0, color: 0xF0EBE0, walkable: true, interactive: false, roomType: 'corridor' },
  25: { type: 0, color: 0xD3C8A5, walkable: true, interactive: false, roomType: 'lobby' },
  26: { type: 6, color: 0x50B450, walkable: true, interactive: false, roomType: 'evac' },
  27: { type: 0, color: 0xC8C8C8, walkable: true, interactive: false, roomType: 'corridor' },
}

function makeTile(id: number): MapTile {
  const info = tileInfo[id] ?? { type: 1, color: 0xF0EBE0, walkable: false, interactive: false }
  return { ...info, roomId: info.roomType, exactColor: true }
}

function buildMapFromScaledData(): MapTile[][] {
  const map: MapTile[][] = []
  for (let y = 0; y < SCALED_MAP_HEIGHT; y++) {
    const row: MapTile[] = []
    for (let x = 0; x < SCALED_MAP_WIDTH; x++) {
      const idx = y * SCALED_MAP_WIDTH + x
      const tile = makeTile(SCALED_MAP_DATA[idx] ?? 0)

      // Apply wall collision from PNG pixel analysis
      // Dark wall lines in the image block movement
      if (tile.walkable && WALL_COLLISION[idx] === 1) {
        tile.walkable = false
        tile.type = 1 // Mark as wall type
      }

      row.push(tile)
    }
    map.push(row)
  }
  return map
}

let loadedMapCache: MapTile[][] | null = null

/** Pre-load is now synchronous since we embed the data directly. */
export async function preloadPlantaBajaMap(): Promise<void> {
  if (!loadedMapCache) {
    loadedMapCache = buildMapFromScaledData()
  }
}

export function clonePlantaBajaMap(): MapTile[][] {
  const source = loadedMapCache ?? buildMapFromScaledData()
  return source.map((row) => row.map((tile) => ({ ...tile })))
}

export function labelForMapTile(tile: { roomType?: string }): string {
  if (!tile.roomType) return ''
  return ROOM_LABELS[tile.roomType] ?? tile.roomType
}