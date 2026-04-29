import { ROOM_TYPES } from '../config'

export interface RoomData {
  id: string
  name: string
  type: string
  floor: number
  x: number
  y: number
  width: number
  height: number
  description: string
  interactionText?: string
  interactionX?: number
  interactionY?: number
}

/**
 * Planta inspirada en plano de evacuación tipo "estrella":
 * LOBBY arriba, cruce central de pasillos, alas (patología / cafetería / consultas / espera / técnico).
 */
export const roomsData: RoomData[] = [
  {
    id: 'main_entrance',
    name: 'Entrada Principal',
    type: ROOM_TYPES.LOBBY,
    floor: 1,
    x: 40,
    y: 10,
    width: 170,
    height: 90,
    description: 'El punto de inicio de nuestro nuevo hospital.',
  },
]

export const getFloorRooms = (floor: number): RoomData[] => {
  return roomsData.filter((room) => room.floor === floor)
}

export const getRoomAt = (floor: number, x: number, y: number): RoomData | undefined => {
  const hits = roomsData.filter(
    (room) =>
      room.floor === floor &&
      x >= room.x &&
      x < room.x + room.width &&
      y >= room.y &&
      y < room.y + room.height
  )
  if (hits.length === 0) return undefined
  if (hits.length === 1) return hits[0]
  hits.sort((a, b) => a.width * a.height - b.width * b.height)
  return hits[0]
}
