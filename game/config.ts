// Game configuration constants
export const GAME_CONFIG = {
  width: 800,
  height: 600,
  tileSize: 16,
  playerSpeed: 120,
  mapWidth: 316,
  mapHeight: 106,
}

// Tile types for map generation
export const TILE_TYPES = {
  FLOOR: 0,
  WALL: 1,
  DOOR: 2,
  STAIRS: 3,
  INTERACTIVE: 4,
  NPC_SPAWN: 5,
  EVAC_ROUTE: 6,
  MEETING_POINT: 7,
  EXIT_SIGN: 8,
}

// Room types
export const ROOM_TYPES = {
  HALLWAY: 'hallway',
  RECEPTION: 'reception',
  WAITING_ROOM: 'waiting_room',
  EMERGENCY: 'emergency',
  URGENCY: 'urgency',
  CAFETERIA: 'cafeteria',
  CONSULTATION: 'consultation',
  LABORATORY: 'laboratory',
  PHARMACY: 'pharmacy',
  REST_ROOM: 'rest_room',
  HOSPITALIZATION: 'hospitalization',
  ICU: 'icu',
  ADMINISTRATION: 'administration',
  MAIN_OFFICE: 'main_office',
  LOBBY: 'lobby',
  PATHOLOGY: 'pathology',
  CONSULTING: 'consulting',
  MEDICAL_ROOM: 'medical_room',
  ATTENTION: 'attention',
  OFFICE: 'office',
  TECHNICAL: 'technical',
  EXTERIOR: 'exterior',
}

// Colors for different tile types (in hex for Phaser)
export const TILE_COLORS = {
  floor: 0xf5f5f5,
  wall: 0x4a5568,
  door: 0x8b5a2b,
  stairs: 0xffd700,
  evac_route: 0x22c55e,
  meeting_point: 0x166534,
  exit_sign: 0x16a34a,
  lobby: 0x9ca3af,
  pathology: 0xc084fc,
  consulting: 0xfacc15,
  attention: 0xf472b6,
  technical: 0x60a5fa,
  reception: 0x9ca3af, // Gris para Lobby
  laboratory: 0xc4b5fd, // Morado para Laboratorio
  consultation: 0xfef08a, // Amarillo para Consultorios
  cafeteria: 0xd7cc8f, // Marrón para Cafetería
  hospitalization: 0xfca5a5, // Rojo para Internamiento
  waiting_room: 0xfed7aa,
  emergency: 0xfc8181,
  urgency: 0xf56565,
  pharmacy: 0x9ae6b4,
  rest_room: 0xfeebc8,
  icu: 0xfeb2b2,
  administration: 0xfaf089,
  main_office: 0xfbd38d,
  hallway: 0xe2e8f0,
}

// NPC definitions
export interface NPCData {
  id: string
  name: string
  type: 'receptionist' | 'doctor' | 'nurse' | 'patient' | 'specialist' | 'administrator'
  floor: number
  x: number
  y: number
  dialogues: string[]
  color: number
}

export const NPC_COLORS = {
  receptionist: 0x4299e1,
  doctor: 0x48bb78,
  nurse: 0xed64a6,
  patient: 0xa0aec0,
  specialist: 0x38b2ac,
  administrator: 0xecc94b,
}
