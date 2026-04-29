import { NPCData, NPC_COLORS } from '../config'

/** Coordenadas alineadas con `PLANTA_BAJA_MAP` (NPC_SPAWN): tile x, y. */
export const npcsData: NPCData[] = [
  {
    id: 'guide_1',
    name: 'Guia del Hospital',
    type: 'receptionist',
    floor: 1,
    x: 100,
    y: 58,
    dialogues: [
      '¡Hola! Estamos construyendo el nuevo hospital desde cero.',
      'Por ahora solo hay este espacio en blanco.',
      'Dime qué quieres que agreguemos primero.',
    ],
    color: NPC_COLORS.receptionist,
  },
]

export const getFloorNPCs = (floor: number): NPCData[] => {
  return npcsData.filter((npc) => npc.floor === floor)
}
