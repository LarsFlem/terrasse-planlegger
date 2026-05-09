import { useProjectStore } from '../store/projectStore.js'

export default function SectionList() {
  const sections = useProjectStore((s) => s.project.sections)
  const selectedId = useProjectStore((s) => s.selectedSectionId)
  const selectSection = useProjectStore((s) => s.selectSection)
  const addSection = useProjectStore((s) => s.addSection)
  const removeSection = useProjectStore((s) => s.removeSection)

  return (
    <div className="section-list">
      <h2>Seksjoner</h2>
      {sections.map((section) => (
        <div
          key={section.id}
          className={`section-item ${section.id === selectedId ? 'selected' : ''}`}
          onClick={() => selectSection(section.id)}
        >
          <div style={{ flex: 1 }}>
            <div className="name">{section.name}</div>
            <div className="meta">
              {section.length}×{section.width} mm · {section.terrain}
            </div>
          </div>
          <button
            className="remove"
            onClick={(e) => {
              e.stopPropagation()
              if (sections.length === 1) {
                alert('Du må ha minst én seksjon.')
                return
              }
              if (confirm(`Slett "${section.name}"?`)) removeSection(section.id)
            }}
            title="Slett seksjon"
          >
            ✕
          </button>
        </div>
      ))}
      <button className="add-section primary" onClick={addSection}>
        + Ny seksjon
      </button>
    </div>
  )
}
