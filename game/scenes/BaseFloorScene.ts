import * as Phaser from 'phaser'
import { GAME_CONFIG, NPCData, TILE_TYPES } from '../config'
import { generateFloorMap, getSpawnPosition, MapTile } from '../data/maps'
import { getFloorNPCs } from '../data/npcs'
import { mixHex } from '../map-renderer'
import { getRoomAt, roomsData, RoomData } from '../data/rooms'
import { labelForMapTile, ROOM_LABELS } from '../data/plantaBaja'

export interface GameEvents {
  onDialogueStart: (npc: NPCData) => void
  onDialogueEnd: () => void
  onRoomEnter: (roomName: string, description: string) => void
  onFloorChange: (floor: number) => void
  onInteractionAvailable: (available: boolean, text?: string) => void
  onPlayerTileChange: (tileX: number, tileY: number) => void
}

export class BaseFloorScene extends Phaser.Scene {
  protected floor: number = 1
  protected map: MapTile[][] = []
  protected player!: Phaser.GameObjects.Image
  protected npcs: Phaser.GameObjects.Container[] = []
  protected npcData: NPCData[] = []
  protected cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  protected wasd!: {
    W: Phaser.Input.Keyboard.Key
    A: Phaser.Input.Keyboard.Key
    S: Phaser.Input.Keyboard.Key
    D: Phaser.Input.Keyboard.Key
  }
  protected interactKey!: Phaser.Input.Keyboard.Key
  protected gameEvents: GameEvents | null = null
  protected isInDialogue: boolean = false
  protected currentRoom: string = ''
  protected interactionIndicator!: Phaser.GameObjects.Text
  protected mapGraphics!: Phaser.GameObjects.Graphics
  protected floorPlanImage?: Phaser.GameObjects.Image
  protected roomLabels: Phaser.GameObjects.Text[] = []
  protected evacuationMarkers: Phaser.GameObjects.Text[] = []
  protected lastPlayerTileX: number = -1
  protected lastPlayerTileY: number = -1
  protected mobileDirection: { x: number; y: number } = { x: 0, y: 0 }

  protected wrapLabel(text: string, maxLineLength: number): string {
    const words = text.split(' ').filter(Boolean)
    const lines: string[] = []
    let currentLine = ''

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word
      if (candidate.length <= maxLineLength) {
        currentLine = candidate
      } else {
        if (currentLine) lines.push(currentLine)
        currentLine = word
      }
    }

    if (currentLine) lines.push(currentLine)
    return lines.slice(0, 2).join('\n')
  }

  constructor(key: string, floor: number, gameEvents: GameEvents | null = null) {
    super({ key })
    this.floor = floor
    this.gameEvents = gameEvents
  }

  setGameEvents(events: GameEvents) {
    this.gameEvents = events
    this.emitSceneSnapshot()
  }

  init(data: { playerX?: number; playerY?: number }) {
    if (data.playerX !== undefined && data.playerY !== undefined) {
      this.registry.set('spawnX', data.playerX)
      this.registry.set('spawnY', data.playerY)
    }
  }

  preload() {
    if (this.floor === 1) {
      const textureKey = this.getFloorPlanTextureKey()
      if (!this.textures.exists(textureKey)) {
        this.load.image(textureKey, '/maps/MAPA_FINAL2.png')
      }
    }
  }

  create() {
    this.map = generateFloorMap(this.floor)
    this.drawMap()
    this.createPlayer()
    this.createNPCs()
    this.setupCamera()
    this.setupControls()
    this.createInteractionIndicator()
    this.checkRoomChange()
    this.emitSceneSnapshot()
  }

  protected drawMap() {
    const { tileSize } = GAME_CONFIG
    const cols = this.map[0]?.length ?? 0
    const rows = this.map.length
    const worldW = cols * tileSize
    const worldH = rows * tileSize
    const textureKey = this.getFloorPlanTextureKey()

    // ── Piso 1: usar MAPA_FINAL2.png como fondo visual ─────────────────────
    if (this.floor === 1 && this.textures.exists(textureKey)) {
      // PNG is 2528×1201, but useful content is ~2528×848 (= tile map).
      // Scale the image so those 848px of content map to worldH.
      const tex = this.textures.get(textureKey).getSourceImage() as HTMLImageElement
      const imgW = tex.width   // 2528
      const imgH = tex.height  // 1201
      const contentH = 848     // TMJ height in source pixels
      const scaleX = worldW / imgW
      const scaleY = worldH / contentH

      this.floorPlanImage = this.add.image(0, 0, textureKey)
      this.floorPlanImage.setOrigin(0, 0)
      this.floorPlanImage.setScale(scaleX, scaleY)
      // Crop to hide the whitespace below the hospital
      this.floorPlanImage.setCrop(0, 0, imgW, contentH)
      this.floorPlanImage.setDepth(0)
      this.floorPlanImage.setScrollFactor(1)
      return
    }

    // ── Fondo con tiles coloreados (fallback o pisos sin PNG) ───────────
    this.mapGraphics = this.add.graphics({ x: 0, y: 0 })

    if (this.floor === 1) {
      // Render colored tiles from the map data
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const tile = this.map[y][x]
          this.mapGraphics.fillStyle(tile.color, 1)
          this.mapGraphics.fillRect(x * tileSize, y * tileSize, tileSize, tileSize)
        }
      }
    } else {
      // Neutral grid for other floors
      this.mapGraphics.fillStyle(0xf8f5ef, 1)
      this.mapGraphics.fillRect(0, 0, worldW, worldH)
      this.mapGraphics.lineStyle(1, 0xd0c8b8, 0.35)
      for (let x = 0; x <= cols; x++) {
        this.mapGraphics.beginPath()
        this.mapGraphics.moveTo(x * tileSize, 0)
        this.mapGraphics.lineTo(x * tileSize, worldH)
        this.mapGraphics.strokePath()
      }
      for (let y = 0; y <= rows; y++) {
        this.mapGraphics.beginPath()
        this.mapGraphics.moveTo(0, y * tileSize)
        this.mapGraphics.lineTo(worldW, y * tileSize)
        this.mapGraphics.strokePath()
      }
    }
    this.mapGraphics.setDepth(0)
  }

  protected getFloorPlanTextureKey(): string {
    return `__hospital_floor_plan_${this.floor}__`
  }

  protected drawRoomLabels() {
    const { tileSize } = GAME_CONFIG
    this.roomLabels.forEach((label) => label.destroy())
    this.roomLabels = []

    const floorRooms = roomsData.filter((room) => room.floor === this.floor)
    floorRooms.forEach((room) => {
      if (room.width < 5 || room.height < 3) return
      const fontSize = room.width >= 10 ? '13px' : '11px'
      const labelText = this.wrapLabel(room.name, room.width >= 10 ? 14 : 11)
      const label = this.add.text(
        (room.x + room.width / 2) * tileSize,
        (room.y + room.height / 2) * tileSize,
        labelText,
        {
          fontSize,
          color: '#e2e8f0',
          backgroundColor: 'rgba(2, 6, 23, 0.58)',
          padding: { x: 6, y: 4 },
          align: 'center',
          fontStyle: 'bold',
          shadow: {
            offsetX: 0,
            offsetY: 1,
            color: '#020617',
            blur: 6,
            fill: true,
          },
        }
      )
      label.setOrigin(0.5)
      label.setDepth(2)
      label.setAlpha(0.94)
      this.roomLabels.push(label)
    })
  }

  protected drawEvacuationGuides() {
    const { tileSize } = GAME_CONFIG
    this.evacuationMarkers.forEach((marker) => marker.destroy())
    this.evacuationMarkers = []

    for (let y = 0; y < this.map.length; y++) {
      for (let x = 0; x < this.map[y].length; x++) {
        const tile = this.map[y][x]
        if (tile.type === TILE_TYPES.EVAC_ROUTE && y % 3 === 0 && x % 2 === 0) {
          const marker = this.add.text(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, '→', {
            fontSize: '12px',
            color: '#dcfce7',
            fontStyle: 'bold',
            shadow: {
              offsetX: 0,
              offsetY: 0,
              color: '#14532d',
              blur: 6,
              fill: true,
            },
          })
          marker.setOrigin(0.5)
          marker.setDepth(3)
          marker.setAlpha(0.85)
          this.evacuationMarkers.push(marker)
        }

        if (tile.type === TILE_TYPES.EXIT_SIGN) {
          const marker = this.add.text(
            x * tileSize + tileSize / 2,
            y * tileSize + tileSize / 2,
            'EXIT',
            {
              fontSize: '10px',
              fontStyle: 'bold',
              color: '#ffffff',
              backgroundColor: '#0f9f57',
              padding: { x: 4, y: 2 },
              shadow: {
                offsetX: 0,
                offsetY: 0,
                color: '#14532d',
                blur: 4,
                fill: true,
              },
            }
          )
          marker.setOrigin(0.5)
          marker.setDepth(3)
          this.evacuationMarkers.push(marker)
        }
      }
    }
  }

  protected createPlayer() {
    const { tileSize } = GAME_CONFIG
    const spawn = getSpawnPosition(this.floor)
    const savedX = this.registry.get('spawnX')
    const savedY = this.registry.get('spawnY')

    const startX =
      savedX !== undefined && this.isWalkableTile(savedX, savedY) ? savedX : spawn.x
    const startY =
      savedY !== undefined && this.isWalkableTile(savedX, savedY) ? savedY : spawn.y

    this.registry.remove('spawnX')
    this.registry.remove('spawnY')

    const playerKey = '__hospital_player_tex__'
    if (!this.textures.exists(playerKey)) {
      const g = this.make.graphics({ x: 0, y: 0 })
      g.setVisible(false)
      const tw = 28
      const th = 30
      g.fillStyle(0x1e3a5f, 1)
      g.fillCircle(tw / 2, 8, 6)
      g.fillStyle(0x2c5282, 1)
      g.fillCircle(tw / 2, 8, 4.5)
      g.fillStyle(0x3182ce, 1)
      g.fillRoundedRect(tw / 2 - 10, 13, 20, 16, 5)
      g.fillStyle(mixHex(0xffffff, 0x3182ce, 0.35), 0.55)
      g.fillRoundedRect(tw / 2 - 10, 13, 20, 5, 4)
      g.lineStyle(1.5, 0x1e40af, 0.85)
      g.strokeRoundedRect(tw / 2 - 10, 13, 20, 16, 5)
      g.generateTexture(playerKey, tw, th)
      g.destroy()
    }

    this.player = this.add.image(
      startX * tileSize + tileSize / 2,
      startY * tileSize + tileSize / 2,
      playerKey
    )
    this.player.setDepth(10)
    this.player.setOrigin(0.5, 0.55)

    this.lastPlayerTileX = startX
    this.lastPlayerTileY = startY
  }

  protected createNPCs() {
    const { tileSize } = GAME_CONFIG
    this.npcData = getFloorNPCs(this.floor)
    this.npcs = []

    const npcKey = '__hospital_npc_body_tex__'
    if (!this.textures.exists(npcKey)) {
      const g = this.make.graphics({ x: 0, y: 0 })
      g.setVisible(false)
      const s = 24
      g.fillStyle(0xffffff, 1)
      g.fillRoundedRect(0, 0, s, s, 6)
      g.lineStyle(2, 0x0f172a, 0.45)
      g.strokeRoundedRect(1, 1, s - 2, s - 2, 5)
      g.generateTexture(npcKey, s, s)
      g.destroy()
    }

    this.npcData.forEach((npc) => {
      const body = this.add.image(0, 0, npcKey)
      body.setTint(npc.color)
      const label = this.add.text(0, -tileSize / 2 - 10, npc.name, {
        fontSize: '10px',
        color: '#e2e8f0',
        backgroundColor: 'rgba(2, 6, 23, 0.75)',
        padding: { x: 5, y: 2 },
        fontStyle: 'bold',
        shadow: {
          offsetX: 0,
          offsetY: 1,
          color: '#020617',
          blur: 6,
          fill: true,
        },
      })
      label.setOrigin(0.5)
      label.setAlpha(0.96)

      const container = this.add.container(
        npc.x * tileSize + tileSize / 2,
        npc.y * tileSize + tileSize / 2,
        [body, label]
      )
      container.setDepth(5)
      container.setData('npcId', npc.id)

      this.npcs.push(container)
    })
  }

  protected setupCamera() {
    const { tileSize } = GAME_CONFIG
    const worldH = this.map.length * tileSize
    const worldW = (this.map[0]?.length ?? 0) * tileSize

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1)
    // Ajusta limites reales segun el mapa activo para evitar recortes/deformaciones.
    this.cameras.main.setBounds(0, 0, worldW, worldH)
    this.cameras.main.setZoom(1.0)
  }

  protected setupControls() {
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.wasd = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }
    this.interactKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E)
    this.interactKey.on('down', () => this.handleInteraction())
  }

  protected createInteractionIndicator() {
    this.interactionIndicator = this.add.text(0, 0, '[E]', {
      fontSize: '14px',
      color: '#082f49',
      backgroundColor: 'rgba(103, 232, 249, 0.95)',
      padding: { x: 6, y: 3 },
      fontStyle: 'bold',
      shadow: {
        offsetX: 0,
        offsetY: 1,
        color: '#cffafe',
        blur: 8,
        fill: true,
      },
    })
    this.interactionIndicator.setOrigin(0.5)
    this.interactionIndicator.setDepth(20)
    this.interactionIndicator.setVisible(false)
  }

  update(_time: number, delta: number) {
    if (this.isInDialogue) return

    this.handleMovement(delta)
    this.checkInteractions()
    this.checkRoomChange()
    this.emitPlayerTileChange()
  }

  protected handleMovement(delta: number) {
    const { playerSpeed } = GAME_CONFIG
    const speed = playerSpeed * (delta / 1000)

    let dx = 0
    let dy = 0

    if (this.cursors.left.isDown || this.wasd.A.isDown) dx = -1
    else if (this.cursors.right.isDown || this.wasd.D.isDown) dx = 1

    if (this.cursors.up.isDown || this.wasd.W.isDown) dy = -1
    else if (this.cursors.down.isDown || this.wasd.S.isDown) dy = 1

    if (dx === 0 && dy === 0) {
      dx = this.mobileDirection.x
      dy = this.mobileDirection.y
    }

    if (dx !== 0 || dy !== 0) {
      if (dx !== 0 && dy !== 0) {
        dx *= 0.707
        dy *= 0.707
      }

      const newX = this.player.x + dx * speed
      const newY = this.player.y + dy * speed

      if (this.canMoveTo(newX, this.player.y)) {
        this.player.x = newX
      }
      if (this.canMoveTo(this.player.x, newY)) {
        this.player.y = newY
      }

      this.player.setRotation(Math.atan2(dy, dx) + Math.PI / 2)
    }
  }

  protected canMoveTo(x: number, y: number): boolean {
    const { tileSize } = GAME_CONFIG
    const halfSize = (tileSize - 8) / 2

    const corners = [
      { x: x - halfSize, y: y - halfSize },
      { x: x + halfSize, y: y - halfSize },
      { x: x - halfSize, y: y + halfSize },
      { x: x + halfSize, y: y + halfSize },
    ]

    for (const corner of corners) {
      const tileX = Math.floor(corner.x / tileSize)
      const tileY = Math.floor(corner.y / tileSize)

      if (tileY < 0 || tileY >= this.map.length || tileX < 0 || tileX >= this.map[0].length) {
        return false
      }

      if (!this.map[tileY][tileX].walkable) {
        return false
      }
    }

    return true
  }

  protected checkInteractions() {
    const { tileSize } = GAME_CONFIG
    const playerTileX = Math.floor(this.player.x / tileSize)
    const playerTileY = Math.floor(this.player.y / tileSize)

    const nearbyNPC = this.findNearbyNPC()
    if (nearbyNPC) {
      this.interactionIndicator.setPosition(this.player.x, this.player.y - 40)
      this.interactionIndicator.setVisible(true)
      this.interactionIndicator.setText('[E] Hablar')
      if (this.gameEvents) {
        this.gameEvents.onInteractionAvailable(true, 'Presiona E para hablar')
      }
      return
    }

    const currentTile = this.map[playerTileY]?.[playerTileX]
    if (currentTile?.interactive && currentTile.roomId) {
      const room = roomsData.find((candidate) => candidate.id === currentTile.roomId)
      if (room) {
        this.interactionIndicator.setPosition(this.player.x, this.player.y - 40)
        this.interactionIndicator.setVisible(true)
        this.interactionIndicator.setText(room.id === 'hospital_exit' ? '[E] Salir' : '[E] Revisar')
        if (this.gameEvents) {
          this.gameEvents.onInteractionAvailable(
            true,
            room.id === 'hospital_exit'
              ? 'Presiona E para intentar salir'
              : room.interactionText || 'Presiona E para interactuar'
          )
        }
        return
      }
    }

    this.interactionIndicator.setVisible(false)
    if (this.gameEvents) {
      this.gameEvents.onInteractionAvailable(false)
    }
  }

  protected findNearbyNPC(): NPCData | null {
    const { tileSize } = GAME_CONFIG
    const interactionRange = tileSize * 1.5

    let closestNPC: NPCData | null = null
    let closestDistance = Number.POSITIVE_INFINITY

    for (let i = 0; i < this.npcs.length; i++) {
      const npcContainer = this.npcs[i]
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        npcContainer.x,
        npcContainer.y
      )

      if (distance < interactionRange && distance < closestDistance) {
        closestDistance = distance
        closestNPC = this.npcData[i]
      }
    }

    return closestNPC
  }

  protected checkRoomChange() {
    const { tileSize } = GAME_CONFIG
    const playerTileX = Math.floor(this.player.x / tileSize)
    const playerTileY = Math.floor(this.player.y / tileSize)

    const tile = this.map[playerTileY]?.[playerTileX]
    const tileLabel = this.floor === 1 ? labelForMapTile(tile) : undefined
    const room = getRoomAt(this.floor, playerTileX, playerTileY)
    const roomName = room?.name || tileLabel || 'Pasillo'

    if (roomName !== this.currentRoom) {
      this.currentRoom = roomName
      if (this.gameEvents && room) {
        this.gameEvents.onRoomEnter(room.name, room.description)
      } else if (this.gameEvents && tileLabel) {
        this.gameEvents.onRoomEnter(tileLabel, 'Zona del plano de planta baja.')
      } else if (this.gameEvents) {
        this.gameEvents.onRoomEnter('Pasillo', 'Pasillo principal del hospital.')
      }
    }
  }

  protected handleInteraction() {
    if (this.isInDialogue) return

    const { tileSize } = GAME_CONFIG
    const playerTileX = Math.floor(this.player.x / tileSize)
    const playerTileY = Math.floor(this.player.y / tileSize)

    const nearbyNPC = this.findNearbyNPC()
    if (nearbyNPC && this.gameEvents) {
      this.isInDialogue = true
      this.gameEvents.onDialogueStart(nearbyNPC)
      return
    }

    const currentTile = this.map[playerTileY]?.[playerTileX]
    if (currentTile?.interactive && currentTile.roomId && this.gameEvents) {
      const room = roomsData.find((candidate) => candidate.id === currentTile.roomId)
      if (room) {
        this.isInDialogue = true
        this.gameEvents.onDialogueStart(this.buildRoomDialogue(room))
        return
      }
      const fallbackName = ROOM_LABELS[currentTile.roomId]
      if (fallbackName) {
        this.isInDialogue = true
        this.gameEvents.onDialogueStart({
          id: currentTile.roomId,
          name: fallbackName,
          type: 'administrator',
          floor: this.floor,
          x: 0,
          y: 0,
          dialogues: ['Punto de interés en el plano de planta baja.'],
          color: 0x64748b,
        })
      }
    }
  }

  endDialogue() {
    this.isInDialogue = false
    if (this.gameEvents) {
      this.gameEvents.onDialogueEnd()
    }
  }

  setMobileDirection(x: number, y: number) {
    this.mobileDirection = { x, y }
  }

  triggerInteraction() {
    this.handleInteraction()
  }

  protected buildRoomDialogue(room: RoomData): NPCData {
    if (room.id === 'hospital_exit') {
      return {
        id: room.id,
        name: room.name,
        type: 'administrator',
        floor: this.floor,
        x: 0,
        y: 0,
        dialogues: [
          'Salida de emergencia: sigues la ruta marcada.',
          'Gracias por participar en el simulacro del hospital.',
        ],
        color: 0x22c55e,
      }
    }

    return {
      id: room.id,
      name: room.name,
      type: 'administrator',
      floor: this.floor,
      x: 0,
      y: 0,
      dialogues: [room.interactionText || room.description],
      color: 0x64748b,
    }
  }

  protected emitPlayerTileChange(force: boolean = false) {
    const { tileSize } = GAME_CONFIG
    const tileX = Math.floor(this.player.x / tileSize)
    const tileY = Math.floor(this.player.y / tileSize)

    if (!force && tileX === this.lastPlayerTileX && tileY === this.lastPlayerTileY) {
      return
    }

    this.lastPlayerTileX = tileX
    this.lastPlayerTileY = tileY

    if (this.gameEvents) {
      this.gameEvents.onPlayerTileChange(tileX, tileY)
    }
  }

  protected emitSceneSnapshot() {
    if (!this.gameEvents) {
      return
    }

    this.gameEvents.onFloorChange(this.floor)

    if (this.player) {
      this.emitPlayerTileChange(true)
      const { tileSize } = GAME_CONFIG
      const tx = Math.floor(this.player.x / tileSize)
      const ty = Math.floor(this.player.y / tileSize)
      const room = getRoomAt(this.floor, tx, ty)
      const t = this.map[ty]?.[tx]
      const tileLabel = this.floor === 1 ? labelForMapTile(t) : undefined

      if (room) {
        this.currentRoom = room.name
        this.gameEvents.onRoomEnter(room.name, room.description)
      } else if (tileLabel) {
        this.currentRoom = tileLabel
        this.gameEvents.onRoomEnter(tileLabel, 'Zona del plano de planta baja.')
      }
    }
  }

  protected isWalkableTile(x: number | undefined, y: number | undefined): boolean {
    if (x === undefined || y === undefined) {
      return false
    }

    return Boolean(this.map[y]?.[x]?.walkable)
  }
}
