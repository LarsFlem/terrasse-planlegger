import { useEffect, useRef, useState } from 'react'
import { useProjectStore } from '../store/projectStore.js'
import { calculateProjectBom } from '../domain/bomCalculator.js'
import { exportProjectPdf } from '../export/pdfExport.js'
import { exportBomCsv } from '../export/csvExport.js'
import { exportStageAsPng } from '../export/pngExport.js'
import {
  exportProjectAsJson,
  importProjectFromFile
} from '../storage/projectStorage.js'

export default function ExportToolbar() {
  const project = useProjectStore((s) => s.project)
  const setProject = useProjectStore((s) => s.setProject)
  const [open, setOpen] = useState(false)
  const fileInputRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function withClose(fn) {
    return () => {
      setOpen(false)
      fn()
    }
  }

  async function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const imported = await importProjectFromFile(file)
      if (!imported.id || !Array.isArray(imported.sections)) {
        alert('Filen ser ikke ut som et gyldig prosjekt.')
        return
      }
      setProject(imported)
    } catch (err) {
      alert('Kunne ikke importere: ' + err.message)
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="export-menu" ref={menuRef}>
      <button className="primary" onClick={() => setOpen((v) => !v)}>
        Eksporter ▾
      </button>
      {open && (
        <div className="menu-popup">
          <button onClick={withClose(() => exportProjectPdf(project, calculateProjectBom(project)))}>
            📄 Hele prosjektet (PDF)
          </button>
          <button onClick={withClose(() => exportBomCsv(project, calculateProjectBom(project)))}>
            📊 Materialliste (CSV)
          </button>
          <button onClick={withClose(() => exportStageAsPng('topdown-stage', `${project.name}-plan.png`))}>
            🖼 Plantegning (PNG)
          </button>
          <button onClick={withClose(() => exportStageAsPng('sideview-stage', `${project.name}-snitt.png`))}>
            🖼 Sidesnitt (PNG)
          </button>
          <button onClick={withClose(() => exportProjectAsJson(project))}>
            💾 Prosjekt (JSON-backup)
          </button>
          <button onClick={withClose(() => fileInputRef.current?.click())}>
            📁 Åpne JSON…
          </button>
        </div>
      )}
      <input
        type="file"
        accept="application/json"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleImport}
      />
    </div>
  )
}
