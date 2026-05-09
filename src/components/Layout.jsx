import SectionList from './SectionList.jsx'
import SectionForm from './SectionForm.jsx'
import TopDownView from './canvas/TopDownView.jsx'
import SideView from './canvas/SideView.jsx'
import BOMTable from './BOMTable.jsx'
import PricePanel from './PricePanel.jsx'
import WarningsPanel from './WarningsPanel.jsx'
import BuildGuide from './BuildGuide.jsx'
import ExportToolbar from './ExportToolbar.jsx'
import { useProjectStore } from '../store/projectStore.js'

export default function Layout() {
  const project = useProjectStore((s) => s.project)
  const setProjectName = useProjectStore((s) => s.setProjectName)
  const newProject = useProjectStore((s) => s.newProject)

  return (
    <div className="app">
      <header className="header">
        <h1>🪵 Terrasse-planlegger</h1>
        <div className="project-name">
          <input
            value={project.name}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Prosjektnavn"
          />
        </div>
        <div className="toolbar">
          <button onClick={() => {
            if (confirm('Start et nytt prosjekt? Nåværende lagres i nettleseren.')) newProject()
          }}>
            Nytt prosjekt
          </button>
          <ExportToolbar />
        </div>
      </header>

      <div className="body">
        <aside className="sidebar">
          <SectionList />
          <SectionForm />
        </aside>

        <main className="main">
          <div className="canvas-pane">
            <div className="label">Plan (ovenfra)</div>
            <TopDownView />
          </div>
          <div className="canvas-pane">
            <div className="label">Sidesnitt</div>
            <SideView />
          </div>
          <div className="bottom-pane">
            <WarningsPanel />
            <BOMTable />
            <PricePanel />
            <BuildGuide />
          </div>
        </main>
      </div>
    </div>
  )
}
