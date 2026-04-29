/** Compartido por `maps`, `plantaBaja` y el renderer para evitar imports circulares. */
export interface MapTile {
  type: number
  roomType?: string
  color: number
  walkable: boolean
  interactive: boolean
  roomId?: string
  exactColor?: boolean
}
