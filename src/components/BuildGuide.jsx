import { useProjectStore } from '../store/projectStore.js'
import { FOUNDATIONS } from '../domain/foundations.js'
import { BOARD_DIMENSIONS, BOARD_TYPES } from '../domain/boards.js'
import { JOIST_DIMENSIONS } from '../domain/joists.js'
import { computeStructure } from '../domain/structure.js'

function guideForSection(section) {
  const foundation = FOUNDATIONS[section.foundation]
  const board = BOARD_DIMENSIONS[section.boardDimension]
  const boardType = BOARD_TYPES[section.boardType]
  const joist = JOIST_DIMENSIONS[section.joistDimension]
  if (!foundation || !board || !boardType || !joist) return []

  const struct = computeStructure(section)
  const numPosts = struct.posts.length
  const numJoists = Math.ceil(section.length / section.joistSpacing) + 1
  const gap = section.boardGap ?? 5

  const fndStep = struct.postSpacingX
    ? `Sett opp ${numPosts} ${foundation.label.toLowerCase()} i et rutenett ${Math.round(struct.postSpacingX)} × ${Math.round(struct.beamSpacingY)} mm c/c (innenfor maks ${foundation.maxSpacingMm} mm). Dybde ~${foundation.typicalDepthMm} mm.`
    : foundation.type === 'continuous_strip'
      ? `Støp ${struct.strips.length} parallelle stripefundamenter med c/c ${Math.round(struct.beamSpacingY)} mm. Dybde ~${foundation.typicalDepthMm} mm.`
      : `Avrett og komprimer underlaget for ${foundation.label.toLowerCase()} — minst ${foundation.typicalDepthMm} mm pukk under hele flaten.`

  return [
    `Stikk ut ${section.length}×${section.width} mm og marker hjørnene.`,
    fndStep,
    struct.beamSpacingY && foundation.type !== 'no_separate_supports'
      ? `Legg bæring (${joist.label}) i lengderetning på fundamentene, c/c ${Math.round(struct.beamSpacingY)} mm.`
      : null,
    `Legg ${numJoists} bjelker (${joist.label}) på tvers med c/c ${section.joistSpacing} mm. Bruk bjelkesko ved endepunktene.`,
    `Sjekk fall — terrassen skal helle ~1% bort fra hus for avrenning.`,
    `Skru fast terrassebord (${boardType.label}, ${board.thicknessMm}×${board.widthMm} mm) med ${gap} mm spalte mellom bordene. To skruer per bjelke per bord.`,
    section.height < 200
      ? `Sørg for lufting under terrassen — vurder å heve eller åpne kantene.`
      : `Sørg for at terrassen er åpen mot underlaget for lufting.`
  ].filter(Boolean)
}

export default function BuildGuide() {
  const project = useProjectStore((s) => s.project)
  const selected = useProjectStore((s) => {
    const id = s.selectedSectionId
    return s.project.sections.find((x) => x.id === id) ?? null
  })

  if (!selected) {
    return <div><h3>Byggeguide</h3><div className="empty-state">Velg en seksjon.</div></div>
  }

  const steps = guideForSection(selected)

  return (
    <div>
      <h3>Byggeguide: {selected.name}</h3>
      <ol className="guide-list">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      {project.sections.length > 1 && (
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>
          Ved flere seksjoner: bygg én og én. Sjekk at høydene matcher der de møtes.
        </div>
      )}
    </div>
  )
}
