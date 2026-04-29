import { MapTile } from '../data/maps'
import { Wing } from '../data/floor-layouts'
import { TILE_COLORS, TILE_TYPES } from '../config'

export const buildWing = (
  map: MapTile[][],
  wing: Wing,
  tileColorMap: Record<string, number>
) => {
  const { position, width, height, rooms } = wing

  // Fill wing area with hallway first
  for (let y = position.y; y < position.y + height; y++) {
    for (let x = position.x; x < position.x + width; x++) {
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

  // Build rooms within wing
  rooms.forEach((room) => {
    const roomX = position.x + room.localX
    const roomY = position.y + room.localY

    // Draw room walls and floor
    for (let y = roomY - 1; y <= roomY + room.height; y++) {
      for (let x = roomX - 1; x <= roomX + room.width; x++) {
        if (x >= 0 && x < map[0].length && y >= 0 && y < map.length) {
          // Wall borders
          if (x === roomX - 1 || x === roomX + room.width || y === roomY - 1 || y === roomY + room.height) {
            map[y][x] = {
              type: TILE_TYPES.WALL,
              color: TILE_COLORS.wall,
              walkable: false,
              interactive: false,
            }
          }
          // Room floor
          else {
            map[y][x] = {
              type: TILE_TYPES.FLOOR,
              color: tileColorMap[room.type] || wing.color,
              walkable: true,
              interactive: false,
            }
          }
        }
      }
    }

    // Add door opening (center of one wall)
    const doorX = roomX + Math.floor(room.width / 2)
    const doorY = roomY - 1

    if (doorY >= 0 && doorY < map.length && doorX >= 0 && doorX < map[0].length) {
      map[doorY][doorX] = {
        type: TILE_TYPES.FLOOR,
        color: TILE_COLORS.door,
        walkable: true,
        interactive: false,
      }
    }
  })
}
