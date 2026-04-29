import { MapTile } from '../data/maps'
import { TILE_TYPES, TILE_COLORS } from '../config'

export interface CorridorSegment {
  startX: number
  startY: number
  endX: number
  endY: number
  width: number
}

export const buildCorridor = (
  map: MapTile[][],
  segment: CorridorSegment
) => {
  const { startX, startY, endX, endY, width } = segment

  if (startX === endX) {
    // Vertical corridor
    const minY = Math.min(startY, endY)
    const maxY = Math.max(startY, endY)
    const halfWidth = Math.floor(width / 2)

    for (let y = minY; y <= maxY; y++) {
      for (let x = startX - halfWidth; x < startX - halfWidth + width; x++) {
        if (x >= 0 && x < map[0].length && y >= 0 && y < map.length) {
          map[y][x] = {
            type: TILE_TYPES.FLOOR,
            color: TILE_COLORS.hallway,
            walkable: true,
            interactive: false,
          }
        }
      }
    }
  } else if (startY === endY) {
    // Horizontal corridor
    const minX = Math.min(startX, endX)
    const maxX = Math.max(startX, endX)
    const halfWidth = Math.floor(width / 2)

    for (let x = minX; x <= maxX; x++) {
      for (let y = startY - halfWidth; y < startY - halfWidth + width; y++) {
        if (x >= 0 && x < map[0].length && y >= 0 && y < map.length) {
          map[y][x] = {
            type: TILE_TYPES.FLOOR,
            color: TILE_COLORS.hallway,
            walkable: true,
            interactive: false,
          }
        }
      }
    }
  } else {
    // L-shaped corridor (horizontal then vertical)
    const horizontalSegment: CorridorSegment = { startX, startY, endX, endY: startY, width }
    const verticalSegment: CorridorSegment = { startX: endX, startY, endX, endY, width }

    buildCorridor(map, horizontalSegment)
    buildCorridor(map, verticalSegment)
  }
}

export const buildIntersection = (
  map: MapTile[][],
  x: number,
  y: number,
  size: number
) => {
  const halfSize = Math.floor(size / 2)

  for (let dx = -halfSize; dx < halfSize; dx++) {
    for (let dy = -halfSize; dy < halfSize; dy++) {
      const px = x + dx
      const py = y + dy

      if (px >= 0 && px < map[0].length && py >= 0 && py < map.length) {
        map[py][px] = {
          type: TILE_TYPES.FLOOR,
          color: TILE_COLORS.hallway,
          walkable: true,
          interactive: false,
        }
      }
    }
  }
}

export const buildWingCorridors = (
  map: MapTile[][],
  lobbyX: number,
  lobbyY: number,
  corridorWidth: number,
  wingEntries: Array<{ x: number; y: number }>
) => {
  // Build main corridors from lobby center to each wing
  wingEntries.forEach((entry) => {
    const segment: CorridorSegment = {
      startX: lobbyX,
      startY: lobbyY,
      endX: entry.x,
      endY: entry.y,
      width: corridorWidth,
    }

    buildCorridor(map, segment)
  })

  // Build central intersection at lobby
  buildIntersection(map, lobbyX, lobbyY, corridorWidth + 2)
}
