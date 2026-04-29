// Define the layout of a single floor with wings and corridors
export interface Wing {
  id: string
  name: string
  color: number
  position: { x: number; y: number } // Top-left corner of wing bounding box
  width: number
  height: number
  corridorEntry: { x: number; y: number } // Connection point to main lobby corridor
  rooms: WingRoom[]
}

export interface WingRoom {
  id: string
  name: string
  localX: number // X relative to wing origin
  localY: number // Y relative to wing origin
  width: number
  height: number
  type: string
}

export interface FloorLayout {
  floorNumber: number
  mapWidth: number
  mapHeight: number
  lobbyCenter: { x: number; y: number }
  lobbySize: { width: number; height: number }
  corridorWidth: number
  wings: Wing[]
}

// Define Floor 1 layout (alineado con GAME_CONFIG / planta baja estática 80×80)
export const floor1Layout: FloorLayout = {
  floorNumber: 1,
  mapWidth: 80,
  mapHeight: 80,
  lobbyCenter: { x: 41, y: 24 },
  lobbySize: { width: 10, height: 10 },
  corridorWidth: 3,
  wings: [
    // LABORATORIO (Top-Left)
    {
      id: 'laboratory',
      name: 'Laboratorio',
      color: 0xc4b5fd, // Morado
      position: { x: 2, y: 2 },
      width: 12,
      height: 10,
      corridorEntry: { x: 14, y: 12 },
      rooms: [
        { id: 'lab_analysis', name: 'Análisis', localX: 1, localY: 1, width: 4, height: 3, type: 'laboratory' },
        { id: 'lab_prep', name: 'Preparación', localX: 6, localY: 1, width: 4, height: 3, type: 'laboratory' },
      ],
    },
    // CONSULTORIOS (Top-Right)
    {
      id: 'consultorio',
      name: 'Consultorios',
      color: 0xfef08a, // Amarillo
      position: { x: 46, y: 2 },
      width: 12,
      height: 10,
      corridorEntry: { x: 46, y: 12 },
      rooms: [
        { id: 'consult_1', name: 'Consultorio 1', localX: 1, localY: 1, width: 4, height: 3, type: 'consultation' },
        { id: 'consult_2', name: 'Consultorio 2', localX: 6, localY: 1, width: 4, height: 3, type: 'consultation' },
      ],
    },
    // CAFETERÍA (Bottom-Left)
    {
      id: 'cafeteria',
      name: 'Cafetería',
      color: 0xd7cc8f, // Marrón
      position: { x: 2, y: 48 },
      width: 12,
      height: 10,
      corridorEntry: { x: 14, y: 48 },
      rooms: [
        { id: 'cafe_seating', name: 'Comedor', localX: 1, localY: 1, width: 5, height: 4, type: 'cafeteria' },
        { id: 'cafe_kitchen', name: 'Cocina', localX: 7, localY: 1, width: 4, height: 4, type: 'kitchen' },
      ],
    },
    // INTERNAMIENTO (Bottom-Right)
    {
      id: 'internamiento',
      name: 'Internamiento',
      color: 0xfca5a5, // Rojo
      position: { x: 46, y: 48 },
      width: 12,
      height: 10,
      corridorEntry: { x: 46, y: 48 },
      rooms: [
        { id: 'patient_room_1', name: 'Habitación 1', localX: 1, localY: 1, width: 4, height: 3, type: 'patient_room' },
        { id: 'patient_room_2', name: 'Habitación 2', localX: 6, localY: 1, width: 4, height: 3, type: 'patient_room' },
      ],
    },
    // ENTRADA (Top-Center)
    {
      id: 'entrada',
      name: 'Entrada',
      color: 0x9ca3af, // Gris
      position: { x: 20, y: 0 },
      width: 20,
      height: 10,
      corridorEntry: { x: 28, y: 10 },
      rooms: [
        { id: 'entry_hall', name: 'Hall Entrada', localX: 1, localY: 1, width: 8, height: 5, type: 'entry' },
        { id: 'reception', name: 'Recepción', localX: 11, localY: 1, width: 6, height: 5, type: 'reception' },
      ],
    },
  ],
}

export const getFloorLayout = (floorNumber: number): FloorLayout | null => {
  if (floorNumber === 1) return floor1Layout
  return null
}
