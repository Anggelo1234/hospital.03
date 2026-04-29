import { BaseFloorScene, GameEvents } from './BaseFloorScene'

export class Floor1Scene extends BaseFloorScene {
  constructor(gameEvents: GameEvents | null = null) {
    super('Floor1Scene', 1, gameEvents)
  }
}
