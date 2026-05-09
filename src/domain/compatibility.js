import { FOUNDATIONS } from './foundations.js'
import { BOARD_DIMENSIONS, BOARD_TYPES } from './boards.js'
import { JOIST_DIMENSIONS } from './joists.js'
import { computeSharedPosts } from './structure.js'

const SEVERITY = {
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
}

function checkSection(section) {
  const issues = []
  const foundation = FOUNDATIONS[section.foundation]
  const board = BOARD_DIMENSIONS[section.boardDimension]
  const boardType = BOARD_TYPES[section.boardType]
  const joist = JOIST_DIMENSIONS[section.joistDimension]

  if (foundation && !foundation.suitableTerrains.includes(section.terrain)) {
    issues.push({
      severity: SEVERITY.ERROR,
      sectionId: section.id,
      message: `${foundation.label} er ikke egnet for terreng "${section.terrain}". Vurder ${foundation.suitableTerrains.join(', ')}.`
    })
  }

  if (board && section.joistSpacing > board.maxJoistSpacingMm) {
    issues.push({
      severity: SEVERITY.WARNING,
      sectionId: section.id,
      message: `Bord ${board.id} mm anbefales med maks senteravstand ${board.maxJoistSpacingMm} mm — du har valgt ${section.joistSpacing} mm. Risiko for fleksing.`
    })
  }

  if (section.foundation === 'direkte_grus' && section.height < 200) {
    issues.push({
      severity: SEVERITY.WARNING,
      sectionId: section.id,
      message: `For lite luft under terrassen (${section.height} mm). Hev til min. 200 mm eller bytt fundament — råtefare.`
    })
  }

  if (section.terrain === 'leire' && foundation && !foundation.frostSafe && section.height < 800) {
    issues.push({
      severity: SEVERITY.WARNING,
      sectionId: section.id,
      message: `Leire krever fundament til frostfri dybde (~800 mm). ${foundation.label} er ikke frostsikkert — vurder støpte søyler eller skruefundament.`
    })
  }

  if (section.terrain === 'stein' && foundation && foundation.id === 'skruefundament') {
    issues.push({
      severity: SEVERITY.ERROR,
      sectionId: section.id,
      message: `Skruefundament fungerer dårlig i fjellgrunn — bruk støpte søyler eller eksisterende stein som anlegg.`
    })
  }

  if (boardType && !boardType.groundContactSafe && section.height < 100) {
    issues.push({
      severity: SEVERITY.WARNING,
      sectionId: section.id,
      message: `${boardType.label} bør ikke ligge i bakkenivå uten luftspalte. Hev konstruksjonen.`
    })
  }

  if (section.slopePercent > 5 && section.foundation === 'betongheller_grus') {
    issues.push({
      severity: SEVERITY.WARNING,
      sectionId: section.id,
      message: `Helning på ${section.slopePercent}% er mye for betongheller — de kan sige ned. Vurder punkt- eller skruefundament.`
    })
  }

  if (joist && section.length > joist.maxSpanMm * 1.5) {
    issues.push({
      severity: SEVERITY.INFO,
      sectionId: section.id,
      message: `Lang seksjon (${section.length} mm) — ${joist.label} bjelker krever flere bæringspunkter. Sjekk c/c på fundamenter.`
    })
  }

  if (board) {
    const gap = section.boardGap ?? 5
    const boardSpacing = board.widthMm + gap
    const boardsExact = section.width / boardSpacing
    const boardsRoundedUp = Math.ceil(boardsExact)
    const overflow = boardsRoundedUp * boardSpacing - section.width
    if (overflow > 50 && boardsExact - Math.floor(boardsExact) > 0.05) {
      const boardsRoundedDown = Math.floor(boardsExact)
      const underflow = section.width - (boardsRoundedDown * boardSpacing - gap)
      issues.push({
        severity: SEVERITY.INFO,
        sectionId: section.id,
        message: `Bredden ${section.width} mm deler seg ikke jevnt på ${board.widthMm} mm bord (${gap} mm spalte). ${boardsRoundedDown} bord dekker ${boardsRoundedDown * boardSpacing - gap} mm (${underflow} mm igjen) — vurder smalere kantbord eller juster bredden.`
      })
    }
  }

  if (section.length > 15000 || section.width > 15000) {
    issues.push({
      severity: SEVERITY.INFO,
      sectionId: section.id,
      message: `Stor seksjon (${section.length}×${section.width} mm) — vurder å dele i flere seksjoner med dilatasjonsfuger for å håndtere termisk bevegelse.`
    })
  }

  return issues
}

function checkCombinations(sections) {
  const issues = []
  if (sections.length < 2) return issues

  for (let i = 0; i < sections.length; i++) {
    for (let j = i + 1; j < sections.length; j++) {
      const a = sections[i]
      const b = sections[j]
      if (!areAdjacent(a, b)) continue

      if (Math.abs(a.height - b.height) > 20) {
        issues.push({
          severity: SEVERITY.WARNING,
          sectionId: null,
          message: `Seksjon "${a.name}" (${a.height} mm) og "${b.name}" (${b.height} mm) ligger inntil hverandre med ulik høyde. Bygg trinn eller juster.`
        })
      }

      if (a.foundation !== b.foundation) {
        issues.push({
          severity: SEVERITY.INFO,
          sectionId: null,
          message: `Seksjon "${a.name}" og "${b.name}" har ulik fundamentering. Legg dilatasjonsfuge mellom dem så de kan bevege seg uavhengig.`
        })
      }
    }
  }

  return issues
}

function areAdjacent(a, b) {
  const ax2 = a.position.x + a.length
  const ay2 = a.position.y + a.width
  const bx2 = b.position.x + b.length
  const by2 = b.position.y + b.width
  const horizontallyOverlapping = a.position.x < bx2 && ax2 > b.position.x
  const verticallyOverlapping = a.position.y < by2 && ay2 > b.position.y
  const horizontallyTouching =
    Math.abs(a.position.x - bx2) < 50 || Math.abs(b.position.x - ax2) < 50
  const verticallyTouching =
    Math.abs(a.position.y - by2) < 50 || Math.abs(b.position.y - ay2) < 50
  return (
    (verticallyOverlapping && horizontallyTouching) ||
    (horizontallyOverlapping && verticallyTouching)
  )
}

export function evaluateProject(project) {
  const all = []
  for (const section of project.sections) {
    all.push(...checkSection(section))
  }
  all.push(...checkCombinations(project.sections))

  const sharedByFoundation = computeSharedPosts(project)
  for (const [foundationId, info] of sharedByFoundation) {
    if (info.count === 0) continue
    const foundation = FOUNDATIONS[foundationId]
    if (!foundation) continue
    all.push({
      severity: SEVERITY.INFO,
      sectionId: null,
      message: `${info.count} ${foundation.label.toLowerCase()} deles mellom seksjoner som rører hverandre. Dobbelttellingen er trukket fra materiallisten.`
    })
  }

  return all
}

export { SEVERITY }
