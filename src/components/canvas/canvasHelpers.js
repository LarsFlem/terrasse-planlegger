import { TERRAINS } from '../../domain/terrain.js'
export { computeStructure } from '../../domain/structure.js'

export function fitScale(stageW, stageH, contentW, contentH, padding = 60) {
  if (contentW <= 0 || contentH <= 0) return 0.1
  return Math.min((stageW - padding * 2) / contentW, (stageH - padding * 2) / contentH)
}

export function bounds(sections) {
  if (sections.length === 0) return { minX: 0, minY: 0, maxX: 5000, maxY: 3000 }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const s of sections) {
    minX = Math.min(minX, s.position.x)
    minY = Math.min(minY, s.position.y)
    maxX = Math.max(maxX, s.position.x + s.length)
    maxY = Math.max(maxY, s.position.y + s.width)
  }
  return { minX, minY, maxX, maxY }
}

export function terrainColor(terrainId) {
  return TERRAINS[terrainId]?.color ?? '#cccccc'
}

export function maxHeight(sections) {
  if (sections.length === 0) return 400
  return Math.max(...sections.map((s) => s.height))
}

export function maxLength(sections) {
  if (sections.length === 0) return 4000
  return Math.max(...sections.map((s) => s.length))
}

export function snapPosition(section, worldX, worldY, others, thresholdMm) {
  let bestX = worldX
  let bestY = worldY
  let bestDxDist = thresholdMm
  let bestDyDist = thresholdMm
  const guideX = []
  const guideY = []

  for (const o of others) {
    if (o.id === section.id) continue

    const xCandidates = [
      { v: o.position.x + o.length, edge: o.position.x + o.length },
      { v: o.position.x - section.length, edge: o.position.x },
      { v: o.position.x, edge: o.position.x },
      { v: o.position.x + o.length - section.length, edge: o.position.x + o.length }
    ]
    for (const c of xCandidates) {
      const d = Math.abs(worldX - c.v)
      if (d < bestDxDist) {
        bestDxDist = d
        bestX = c.v
      }
    }

    const yCandidates = [
      { v: o.position.y + o.width, edge: o.position.y + o.width },
      { v: o.position.y - section.width, edge: o.position.y },
      { v: o.position.y, edge: o.position.y },
      { v: o.position.y + o.width - section.width, edge: o.position.y + o.width }
    ]
    for (const c of yCandidates) {
      const d = Math.abs(worldY - c.v)
      if (d < bestDyDist) {
        bestDyDist = d
        bestY = c.v
      }
    }
  }

  const xSnapped = bestDxDist < thresholdMm
  const ySnapped = bestDyDist < thresholdMm
  if (xSnapped) {
    guideX.push(bestX, bestX + section.length)
  }
  if (ySnapped) {
    guideY.push(bestY, bestY + section.width)
  }
  if (!xSnapped) bestX = Math.round(worldX / 100) * 100
  if (!ySnapped) bestY = Math.round(worldY / 100) * 100

  return { x: bestX, y: bestY, xSnapped, ySnapped, guideX, guideY }
}
