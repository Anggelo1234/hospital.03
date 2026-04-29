import * as Phaser from 'phaser'
import { TILE_TYPES } from './config'
import type { MapTile } from './data/mapTile'

export function mixHex(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff
  const ag = (a >> 8) & 0xff
  const ab = a & 0xff
  const br = (b >> 16) & 0xff
  const bg = (b >> 8) & 0xff
  const bb = b & 0xff
  const r = Math.round(ar + (br - ar) * t)
  const g = Math.round(ag + (bg - ag) * t)
  const bl = Math.round(ab + (bb - ab) * t)
  return (r << 16) | (g << 8) | bl
}

function cellWalkable(map: MapTile[][], x: number, y: number): boolean {
  const row = map[y]
  if (!row || x < 0 || x >= row.length) return false
  return Boolean(row[x]?.walkable)
}

function subtleFloorTint(base: number, x: number, y: number): number {
  const n = ((x * 7919 + y * 21341) >>> 0) % 7
  const t = 0.02 + n * 0.008
  return mixHex(base, 0x1a1a1a, t)
}

function paintWall(
  gfx: Phaser.GameObjects.Graphics,
  map: MapTile[][],
  x: number,
  y: number,
  px: number,
  py: number,
  ts: number,
  baseColor: number
): void {
  const core = mixHex(baseColor, 0x0f172a, 0.45)
  const light = mixHex(baseColor, 0xffffff, 0.38)
  const shadow = mixHex(baseColor, 0x000000, 0.55)

  gfx.fillStyle(core, 1)
  gfx.fillRect(px, py, ts, ts)

  const pad = 2
  if (cellWalkable(map, x, y - 1)) {
    gfx.fillStyle(light, 0.85)
    gfx.fillRect(px, py, ts, pad)
  }
  if (cellWalkable(map, x - 1, y)) {
    gfx.fillStyle(light, 0.55)
    gfx.fillRect(px, py, pad, ts)
  }
  if (cellWalkable(map, x, y + 1)) {
    gfx.fillStyle(shadow, 0.5)
    gfx.fillRect(px, py + ts - pad, ts, pad)
  }
  if (cellWalkable(map, x + 1, y)) {
    gfx.fillStyle(shadow, 0.45)
    gfx.fillRect(px + ts - pad, py, pad, ts)
  }

  gfx.lineStyle(1, mixHex(baseColor, 0x000000, 0.35), 0.35)
  gfx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1)
}

function paintDoor(
  gfx: Phaser.GameObjects.Graphics,
  px: number,
  py: number,
  ts: number,
  x: number,
  y: number,
  map: MapTile[][]
): void {
  const frame = mixHex(0x8b5a2b, 0x1a0f0a, 0.35)
  const panel = mixHex(0xc4a574, 0xffffff, 0.12)
  const panelDark = mixHex(0x8b5a2b, 0x000000, 0.25)

  gfx.fillStyle(frame, 1)
  gfx.fillRect(px, py, ts, ts)

  const inset = 3
  gfx.fillStyle(panel, 1)
  gfx.fillRect(px + inset, py + inset, ts - inset * 2, ts - inset * 2)

  const vertical = cellWalkable(map, x - 1, y) !== cellWalkable(map, x + 1, y)
  gfx.lineStyle(1, panelDark, 0.9)
  if (vertical) {
    gfx.lineBetween(px + ts / 2, py + inset + 1, px + ts / 2, py + ts - inset - 1)
  } else {
    gfx.lineBetween(px + inset + 1, py + ts / 2, px + ts - inset - 1, py + ts / 2)
  }

  gfx.lineStyle(1, mixHex(frame, 0xffffff, 0.2), 0.6)
  gfx.strokeRect(px + inset + 0.5, py + inset + 0.5, ts - inset * 2 - 1, ts - inset * 2 - 1)
}

function paintEvac(gfx: Phaser.GameObjects.Graphics, px: number, py: number, ts: number): void {
  const base = mixHex(0x22c55e, 0x14532d, 0.15)
  gfx.fillStyle(base, 1)
  gfx.fillRect(px, py, ts, ts)

  gfx.fillStyle(0xffffff, 0.22)
  const stripe = Math.max(2, Math.floor(ts / 8))
  for (let i = 0; i < ts; i += stripe * 2) {
    gfx.fillRect(px + i, py, stripe, ts)
  }

  gfx.lineStyle(1, mixHex(0xffffff, 0xbbf7d0, 0.5), 0.35)
  gfx.strokeRect(px + 1, py + 1, ts - 2, ts - 2)
}

function paintExitTile(gfx: Phaser.GameObjects.Graphics, px: number, py: number, ts: number): void {
  gfx.fillStyle(mixHex(0x16a34a, 0x052e16, 0.2), 1)
  gfx.fillRect(px, py, ts, ts)
  gfx.fillStyle(0xdc2626, 1)
  const bw = ts - 6
  const bh = Math.floor(ts * 0.35)
  gfx.fillRect(px + 3, py + 4, bw, bh)
  gfx.lineStyle(1, 0xffffff, 0.5)
  gfx.strokeRect(px + 3.5, py + 4.5, bw - 1, bh - 1)
}

function paintInteractiveFloor(
  gfx: Phaser.GameObjects.Graphics,
  px: number,
  py: number,
  ts: number,
  floorColor: number
): void {
  const base = subtleFloorTint(floorColor, Math.floor(px / ts), Math.floor(py / ts))
  gfx.fillStyle(base, 1)
  gfx.fillRect(px, py, ts, ts)

  gfx.lineStyle(1, mixHex(0xf59e0b, floorColor, 0.4), 0.75)
  gfx.strokeRect(px + 2, py + 2, ts - 4, ts - 4)
  gfx.lineStyle(1, mixHex(0xfbbf24, 0xffffff, 0.5), 0.35)
  gfx.strokeRect(px + 4, py + 4, ts - 8, ts - 8)
}

function roomAccent(
  gfx: Phaser.GameObjects.Graphics,
  px: number,
  py: number,
  ts: number,
  roomType: string | undefined,
  x: number,
  y: number
): void {
  if (!roomType) return
  const seed = (x * 17 + y * 31) % 11
  if (seed > 4) return

  const cx = px + ts / 2
  const cy = py + ts / 2

  if (roomType === 'consultation' || roomType === 'medical_room') {
    gfx.fillStyle(mixHex(0x64748b, 0xffffff, 0.2), 0.55)
    gfx.fillRoundedRect(px + 6, py + 8, ts - 12, ts - 14, 2)
    gfx.lineStyle(1, 0x475569, 0.35)
    gfx.strokeRoundedRect(px + 6, py + 8, ts - 12, ts - 14, 2)
  } else if (roomType === 'waiting_room' || roomType === 'attention') {
    gfx.fillStyle(0xf472b6, 0.2)
    gfx.fillRoundedRect(px + 7, py + 10, ts - 14, ts - 16, 3)
  } else if (roomType === 'laboratory' || roomType === 'pathology') {
    gfx.fillStyle(0x7c3aed, 0.18)
    gfx.fillCircle(cx, cy, ts * 0.18)
  } else if (roomType === 'cafeteria') {
    gfx.fillStyle(0x78350f, 0.22)
    gfx.fillEllipse(cx, cy + 2, ts * 0.45, ts * 0.22)
  } else if (roomType === 'reception' || roomType === 'lobby') {
    gfx.fillStyle(0x0f172a, 0.12)
    gfx.fillRect(px + 4, py + ts - 5, ts - 8, 3)
  }
}

function paintWalkableFloor(
  gfx: Phaser.GameObjects.Graphics,
  map: MapTile[][],
  x: number,
  y: number,
  px: number,
  py: number,
  ts: number,
  tile: MapTile
): void {
  const checker = (x + y) & 1 ? 0.018 : 0
  const base = mixHex(tile.color, 0xffffff, checker)
  const floorColor = subtleFloorTint(base, x, y)

  gfx.fillStyle(floorColor, 1)
  gfx.fillRect(px, py, ts, ts)

  const grout = mixHex(tile.color, 0x0f172a, 0.35)
  gfx.lineStyle(1, grout, 0.08)
  gfx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1)

  if (!cellWalkable(map, x, y - 1)) {
    gfx.fillStyle(mixHex(tile.color, 0x000000, 0.22), 0.65)
    gfx.fillRect(px, py, ts, 2)
  }
  if (!cellWalkable(map, x - 1, y)) {
    gfx.fillStyle(mixHex(tile.color, 0x000000, 0.18), 0.5)
    gfx.fillRect(px, py, 2, ts)
  }

  if (tile.roomId) {
    roomAccent(gfx, px, py, ts, tile.roomType, x, y)
  }
}

function paintCell(
  gfx: Phaser.GameObjects.Graphics,
  map: MapTile[][],
  x: number,
  y: number,
  px: number,
  py: number,
  ts: number,
  tile: MapTile
): void {
  if (tile.exactColor) {
    gfx.fillStyle(tile.color, 1)
    gfx.fillRect(px, py, ts, ts)
    return
  }

  if (!tile.walkable) {
    paintWall(gfx, map, x, y, px, py, ts, tile.color)
    return
  }

  if (tile.type === TILE_TYPES.DOOR) {
    paintDoor(gfx, px, py, ts, x, y, map)
    return
  }

  if (tile.type === TILE_TYPES.EVAC_ROUTE) {
    paintEvac(gfx, px, py, ts)
    return
  }

  if (tile.type === TILE_TYPES.EXIT_SIGN) {
    paintExitTile(gfx, px, py, ts)
    return
  }

  if (tile.type === TILE_TYPES.MEETING_POINT) {
    const base = mixHex(0x166534, 0x052e16, 0.2)
    gfx.fillStyle(base, 1)
    gfx.fillRoundedRect(px + 2, py + 2, ts - 4, ts - 4, 3)
    gfx.lineStyle(1, mixHex(0x86efac, 0xffffff, 0.4), 0.9)
    gfx.strokeRoundedRect(px + 2.5, py + 2.5, ts - 5, ts - 5, 3)
    return
  }

  if (tile.type === TILE_TYPES.NPC_SPAWN) {
    paintWalkableFloor(gfx, map, x, y, px, py, ts, tile)
    gfx.fillStyle(0x2563eb, 0.85)
    gfx.fillCircle(px + ts / 2, py + ts / 2, Math.max(3, ts * 0.18))
    gfx.lineStyle(1, 0xffffff, 0.7)
    gfx.strokeCircle(px + ts / 2, py + ts / 2, Math.max(3, ts * 0.18))
    return
  }

  if (tile.type === TILE_TYPES.INTERACTIVE) {
    paintInteractiveFloor(gfx, px, py, ts, tile.color)
    return
  }

  paintWalkableFloor(gfx, map, x, y, px, py, ts, tile)
}

export function paintHospitalMap(
  gfx: Phaser.GameObjects.Graphics,
  map: MapTile[][],
  tileSize: number
): void {
  gfx.clear()
  const h = map.length
  const w = map[0]?.length ?? 0

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tile = map[y][x]
      paintCell(gfx, map, x, y, x * tileSize, y * tileSize, tileSize, tile)
    }
  }
}
