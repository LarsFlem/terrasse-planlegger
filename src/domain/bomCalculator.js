import { FOUNDATIONS } from './foundations.js'
import { BOARD_DIMENSIONS, BOARD_TYPES } from './boards.js'
import { JOIST_DIMENSIONS } from './joists.js'
import { computeSharedPosts } from './structure.js'

function lineItem(component, dimension, qty, unit, unitPriceNok) {
  return {
    component,
    dimension,
    qty,
    unit,
    unitPriceNok,
    sumNok: Math.round(qty * unitPriceNok * 100) / 100
  }
}

function ceil(n) {
  return Math.ceil(n)
}

export function calculateSectionBom(section, prices = {}) {
  const lines = []
  const board = BOARD_DIMENSIONS[section.boardDimension]
  const boardType = BOARD_TYPES[section.boardType]
  const joist = JOIST_DIMENSIONS[section.joistDimension]
  const foundation = FOUNDATIONS[section.foundation]

  if (!board || !boardType || !joist || !foundation) {
    return { lines: [], totalNok: 0, areaM2: 0 }
  }

  const lengthM = section.length / 1000
  const widthM = section.width / 1000
  const areaM2 = lengthM * widthM

  // Boards run in the LENGTH direction. Each board is lengthM long.
  // Spaced at boardWidth + gap across the WIDTH.
  const gap = section.boardGap ?? 5
  const boardSpacingMm = board.widthMm + gap
  const numBoards = ceil(section.width / boardSpacingMm)
  const boardLinearM = numBoards * lengthM
  const boardPricePerM = (prices.boardPricePerMeter ?? board.basePricePerMeterNok) * boardType.pricePerMeterMultiplier
  lines.push(
    lineItem(
      `Terrassebord ${boardType.label}`,
      `${board.thicknessMm}×${board.widthMm} mm`,
      Math.round(boardLinearM * 10) / 10,
      'lm',
      Math.round(boardPricePerM * 100) / 100
    )
  )

  // Joists run PERPENDICULAR to boards = WIDTH direction. Each joist is widthM long.
  // Spaced at joistSpacing along the LENGTH.
  const numJoists = ceil(section.length / section.joistSpacing) + 1
  const joistLinearM = numJoists * widthM
  const joistPricePerM = prices.joistPricePerMeter ?? joist.pricePerMeterNok
  lines.push(
    lineItem(
      'Bjelkelag',
      joist.label,
      Math.round(joistLinearM * 10) / 10,
      'lm',
      joistPricePerM
    )
  )

  let numFoundations = 0
  let numJoistHangers = 0

  if (foundation.type === 'no_separate_supports') {
    // direkte_grus: joists rest directly on compacted gravel.
    // No beams, no discrete posts, no joist hangers.
    // Add a line item for the gravel base material.
    const gravelM3 = Math.round(areaM2 * 0.15 * 100) / 100 // 150mm gravel layer
    lines.push(
      lineItem(
        'Pukk/grus til avrettet underlag',
        '0–32 mm, 150 mm tykt',
        gravelM3,
        'm³',
        prices.gravelPricePerM3 ?? 350
      )
    )
  } else if (foundation.type === 'continuous_strip') {
    // strekkfundament: continuous strip(s) under the beam line(s).
    // Beams run perpendicular to joists = LENGTH direction.
    // Number of beam lines = supports needed along WIDTH.
    const beamSpacing = Math.min(joist.maxSpanMm, 2400)
    const numBeamLines = Math.max(2, ceil(section.width / beamSpacing) + 1)
    const stripLm = numBeamLines * lengthM
    lines.push(
      lineItem(
        'Bæring (langsgående)',
        joist.label,
        Math.round(stripLm * 10) / 10,
        'lm',
        joistPricePerM
      )
    )
    lines.push(
      lineItem(
        foundation.label,
        'støpt strip',
        Math.round(stripLm * 10) / 10,
        'lm',
        prices.foundationUnitPrice ?? foundation.pricePerUnit
      )
    )
    numJoistHangers = numJoists * 2
  } else {
    // discrete_posts: punktfundament, skruefundament, etc.
    // Beams run perpendicular to joists = LENGTH direction (each lengthM long).
    // Spaced along WIDTH at min(fnd.maxSpacing, joist.maxSpan).
    const beamSpacing = Math.min(foundation.maxSpacingMm, joist.maxSpanMm)
    const numBeamLines = Math.max(2, ceil(section.width / beamSpacing) + 1)
    const beamLinearM = numBeamLines * lengthM
    lines.push(
      lineItem(
        'Bæring (langsgående)',
        joist.label,
        Math.round(beamLinearM * 10) / 10,
        'lm',
        joistPricePerM
      )
    )

    // Posts placed along each beam line at fnd.maxSpacing.
    const postsPerBeamLine = Math.max(2, ceil(section.length / foundation.maxSpacingMm) + 1)
    numFoundations = numBeamLines * postsPerBeamLine

    if (foundation.pricePerUnit > 0) {
      lines.push(
        lineItem(
          foundation.label,
          'pr. punkt',
          numFoundations,
          'stk',
          prices.foundationUnitPrice ?? foundation.pricePerUnit
        )
      )
    }
    numJoistHangers = numJoists * 2
  }

  // Screws: ~25 per m².
  const numScrews = ceil(areaM2 * 25)
  lines.push(
    lineItem('Terrasseskruer rustfri', 'A4 4.5×60mm', numScrews, 'stk', prices.screwUnitPrice ?? 1.2)
  )

  if (numJoistHangers > 0) {
    lines.push(
      lineItem('Bjelkesko', `for ${joist.label}`, numJoistHangers, 'stk', prices.hangerUnitPrice ?? 18)
    )
  }

  const totalNok = lines.reduce((s, l) => s + l.sumNok, 0)

  return { lines, totalNok: Math.round(totalNok * 100) / 100, areaM2: Math.round(areaM2 * 100) / 100 }
}

export function calculateProjectBom(project) {
  const perSection = project.sections.map((s) => ({
    section: s,
    ...calculateSectionBom(s, project.prices)
  }))

  const aggregated = new Map()
  for (const { lines } of perSection) {
    for (const line of lines) {
      const key = `${line.component}|${line.dimension}|${line.unit}`
      const existing = aggregated.get(key)
      if (existing) {
        existing.qty = Math.round((existing.qty + line.qty) * 100) / 100
        existing.sumNok = Math.round((existing.sumNok + line.sumNok) * 100) / 100
      } else {
        aggregated.set(key, { ...line })
      }
    }
  }

  const sharedByFoundation = computeSharedPosts(project)
  const sharedFoundations = []
  for (const [foundationId, info] of sharedByFoundation) {
    if (info.count === 0) continue
    const foundation = FOUNDATIONS[foundationId]
    if (!foundation || foundation.pricePerUnit === 0) continue
    const lineKey = Array.from(aggregated.keys()).find((k) =>
      k.startsWith(`${foundation.label}|`)
    )
    if (!lineKey) continue
    const line = aggregated.get(lineKey)
    line.qty = Math.max(0, line.qty - info.count)
    line.sumNok = Math.round(line.qty * line.unitPriceNok * 100) / 100
    sharedFoundations.push({
      foundationId,
      label: foundation.label,
      count: info.count,
      savedNok: Math.round(info.count * line.unitPriceNok * 100) / 100
    })
  }

  const totalAreaM2 = perSection.reduce((s, p) => s + p.areaM2, 0)
  const totalNok = Array.from(aggregated.values()).reduce((s, l) => s + l.sumNok, 0)

  return {
    perSection,
    aggregated: Array.from(aggregated.values()),
    sharedFoundations,
    totalNok: Math.round(totalNok * 100) / 100,
    totalAreaM2: Math.round(totalAreaM2 * 100) / 100
  }
}
