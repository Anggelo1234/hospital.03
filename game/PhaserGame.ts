import * as Phaser from 'phaser'
import { GAME_CONFIG } from './config'
import { Floor1Scene } from './scenes/FloorScenes'
import { BaseFloorScene, GameEvents } from './scenes/BaseFloorScene'

export const createGame = (
  parent: HTMLElement,
  gameEvents: GameEvents
): Phaser.Game => {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: GAME_CONFIG.width,
    height: GAME_CONFIG.height,
    parent,
    backgroundColor: '#1a202c',
    scene: [new Floor1Scene(gameEvents)],
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
    },
  }

  const game = new Phaser.Game(config)

  return game
}

export const getCurrentScene = (game: Phaser.Game): BaseFloorScene | null => {
  const activeScenes = game.scene.getScenes(true)
  for (const scene of activeScenes) {
    if (scene instanceof BaseFloorScene) {
      return scene
    }
  }
  return null
}
