import { promises as fs } from 'node:fs'
import path from 'node:path'
import { NextResponse } from 'next/server'

type TiledLayer = {
  type: string
  image?: string
}

type TiledMap = {
  layers?: TiledLayer[]
}

const MIME_BY_EXTENSION: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

export const runtime = 'nodejs'

const fileExists = async (filePath: string): Promise<boolean> => {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

const findFloorPlanFile = async (): Promise<string | null> => {
  const projectRoot = process.cwd()
  const publicCandidates = [
    path.join(projectRoot, 'public', 'hospital-plan.jpg'),
    path.join(projectRoot, 'public', 'hospital-plan.jpeg'),
    path.join(projectRoot, 'public', 'hospital-plan.png'),
    path.join(projectRoot, 'public', 'hospital-plan.webp'),
  ]

  for (const candidate of publicCandidates) {
    if (await fileExists(candidate)) {
      return candidate
    }
  }

  const tmjPath = path.join(projectRoot, 'map', 'MAPA COLOR.tmj.json')
  if (!(await fileExists(tmjPath))) {
    return null
  }

  const tmjRaw = await fs.readFile(tmjPath, 'utf8')
  const tmjMap = JSON.parse(tmjRaw) as TiledMap
  const imageLayer = tmjMap.layers?.find((layer) => layer.type === 'imagelayer' && layer.image)

  if (!imageLayer?.image) {
    return null
  }

  const resolvedImagePath = path.resolve(path.dirname(tmjPath), imageLayer.image)
  if (await fileExists(resolvedImagePath)) {
    return resolvedImagePath
  }

  return null
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const floor = url.searchParams.get('floor')

  if (floor && floor !== '1') {
    return NextResponse.json({ error: 'Floor plan unavailable.' }, { status: 404 })
  }

  const floorPlanFile = await findFloorPlanFile()
  if (!floorPlanFile) {
    return NextResponse.json({ error: 'Floor plan image not found.' }, { status: 404 })
  }

  const extension = path.extname(floorPlanFile).toLowerCase()
  const contentType = MIME_BY_EXTENSION[extension] ?? 'application/octet-stream'
  const fileBuffer = await fs.readFile(floorPlanFile)

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
    },
  })
}
