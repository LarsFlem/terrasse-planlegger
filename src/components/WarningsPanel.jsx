import { useProjectStore } from '../store/projectStore.js'
import { evaluateProject, SEVERITY } from '../domain/compatibility.js'

const SEVERITY_LABEL = {
  [SEVERITY.ERROR]: 'Feil',
  [SEVERITY.WARNING]: 'Advarsel',
  [SEVERITY.INFO]: 'Info'
}

export default function WarningsPanel() {
  const project = useProjectStore((s) => s.project)
  const issues = evaluateProject(project)

  return (
    <div>
      <h3>⚠ Sjekk og advarsler</h3>
      {issues.length === 0 ? (
        <div style={{ fontSize: 12, color: '#1e6091' }}>
          ✓ Ingen problemer oppdaget.
        </div>
      ) : (
        <ul className="warning-list">
          {issues.map((issue, i) => (
            <li key={i} className={`warning-item ${issue.severity}`}>
              <strong>{SEVERITY_LABEL[issue.severity]}:</strong> {issue.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
