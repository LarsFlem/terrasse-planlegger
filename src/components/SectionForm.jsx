import { useProjectStore } from '../store/projectStore.js'
import { TERRAIN_OPTIONS } from '../domain/terrain.js'
import { FOUNDATION_OPTIONS } from '../domain/foundations.js'
import { BOARD_TYPE_OPTIONS, BOARD_DIMENSION_OPTIONS } from '../domain/boards.js'
import { JOIST_OPTIONS, JOIST_SPACING_OPTIONS } from '../domain/joists.js'

export default function SectionForm() {
  const section = useProjectStore((s) => {
    const id = s.selectedSectionId
    return s.project.sections.find((x) => x.id === id) ?? null
  })
  const updateSection = useProjectStore((s) => s.updateSection)

  if (!section) {
    return <div className="empty-state">Ingen seksjon valgt.</div>
  }

  function update(field, value) {
    updateSection(section.id, { [field]: value })
  }

  function updateNum(field, value) {
    const num = Number(value)
    if (!isNaN(num)) update(field, num)
  }

  return (
    <div className="section-form">
      <h2 style={{ margin: 0, padding: 0 }}>Detaljer: {section.name}</h2>

      <div className="field">
        <label>Navn</label>
        <input value={section.name} onChange={(e) => update('name', e.target.value)} />
      </div>

      <div className="row">
        <div className="field">
          <label>Lengde <span className="hint">mm</span></label>
          <input type="number" value={section.length} onChange={(e) => updateNum('length', e.target.value)} />
        </div>
        <div className="field">
          <label>Bredde <span className="hint">mm</span></label>
          <input type="number" value={section.width} onChange={(e) => updateNum('width', e.target.value)} />
        </div>
      </div>

      <div className="row">
        <div className="field">
          <label>Høyde over bakke <span className="hint">mm</span></label>
          <input type="number" value={section.height} onChange={(e) => updateNum('height', e.target.value)} />
        </div>
        <div className="field">
          <label>Helning <span className="hint">%</span></label>
          <input type="number" step="0.5" value={section.slopePercent} onChange={(e) => updateNum('slopePercent', e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>Terreng</label>
        <select value={section.terrain} onChange={(e) => update('terrain', e.target.value)}>
          {TERRAIN_OPTIONS.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Fundamentering</label>
        <select value={section.foundation} onChange={(e) => update('foundation', e.target.value)}>
          {FOUNDATION_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
      </div>

      <div className="row">
        <div className="field">
          <label>Bordtype</label>
          <select value={section.boardType} onChange={(e) => update('boardType', e.target.value)}>
            {BOARD_TYPE_OPTIONS.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Bord-dimensjon</label>
          <select value={section.boardDimension} onChange={(e) => update('boardDimension', e.target.value)}>
            {BOARD_DIMENSION_OPTIONS.map((b) => (
              <option key={b.id} value={b.id}>{b.thicknessMm}×{b.widthMm} mm</option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>
          Spalte mellom bord <span className="hint">mm</span>
          <span
            className="help-icon"
            title={
              'Vanlige verdier:\n' +
              '• Trykkimpregnert / Royal: 5–7 mm (krymper når tørt)\n' +
              '• Kjerneved / Lerk: 6–8 mm (lite krymp, gir lufting)\n' +
              '• Kompositt (WPC): 4–6 mm (stabilt materiale)\n' +
              '• Termobehandlet: 5–6 mm\n\n' +
              'Større spalte = bedre lufting og avrenning, men mer synlig.'
            }
          >ⓘ</span>
        </label>
        <input
          type="number"
          min="0"
          max="20"
          step="1"
          value={section.boardGap ?? 5}
          onChange={(e) => updateNum('boardGap', e.target.value)}
        />
      </div>

      <div className="row">
        <div className="field">
          <label>Bjelkelag</label>
          <select value={section.joistDimension} onChange={(e) => update('joistDimension', e.target.value)}>
            {JOIST_OPTIONS.map((j) => (
              <option key={j.id} value={j.id}>{j.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Senteravstand</label>
          <select value={section.joistSpacing} onChange={(e) => updateNum('joistSpacing', e.target.value)}>
            {JOIST_SPACING_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
