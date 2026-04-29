export interface MissionStep {
  targetType: 'npc' | 'room'
  targetId: string
  objective: string
}

export interface MissionSnapshot {
  objective: string
  progress: number
  total: number
  completed: boolean
}

export const MISSION_STEPS: MissionStep[] = [
  {
    targetType: 'npc',
    targetId: 'receptionist_1',
    objective: 'Habla con Maria en el LOBBY PLANTA BAJA.',
  },
  {
    targetType: 'npc',
    targetId: 'waiting_guide',
    objective: 'Dirigete al sector rosa y habla con la guia en SALA DE ESPERA.',
  },
  {
    targetType: 'npc',
    targetId: 'doctor_consult',
    objective: 'Ve al ala derecha (CONSULTORIOS) y habla con la doctora.',
  },
  {
    targetType: 'room',
    targetId: 'hospital_exit',
    objective: 'Sigue la ruta de evacuacion hasta la SALIDA DE EMERGENCIA.',
  },
]

export const getMissionSnapshot = (completedSteps: number): MissionSnapshot => {
  const total = MISSION_STEPS.length

  if (completedSteps >= total) {
    return {
      objective: 'Recorrido completado. Puedes seguir explorando el hospital.',
      progress: total,
      total,
      completed: true,
    }
  }

  return {
    objective: MISSION_STEPS[completedSteps].objective,
    progress: completedSteps,
    total,
    completed: false,
  }
}
