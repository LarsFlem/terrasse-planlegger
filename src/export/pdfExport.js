import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { evaluateProject, SEVERITY } from '../domain/compatibility.js'

const SEV_LABEL = {
  [SEVERITY.ERROR]: 'Feil',
  [SEVERITY.WARNING]: 'Advarsel',
  [SEVERITY.INFO]: 'Info'
}

export function exportProjectPdf(project, bom) {
  const doc = new jsPDF()
  const dateStr = new Date().toLocaleDateString('nb-NO')

  doc.setFontSize(18)
  doc.text('Terrasse-planlegger', 14, 18)
  doc.setFontSize(12)
  doc.text(`Prosjekt: ${project.name}`, 14, 28)
  doc.setFontSize(10)
  doc.text(`Dato: ${dateStr}`, 14, 34)
  doc.text(`Totalt areal: ${bom.totalAreaM2} m²`, 14, 40)

  doc.setFontSize(13)
  doc.text('Seksjoner', 14, 52)
  const sectionRows = project.sections.map((s) => [
    s.name,
    `${s.length}×${s.width} mm`,
    `${s.height} mm`,
    s.terrain,
    s.foundation,
    s.boardType
  ])
  autoTable(doc, {
    startY: 56,
    head: [['Navn', 'Dim.', 'Høyde', 'Terreng', 'Fundament', 'Bordtype']],
    body: sectionRows,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [139, 94, 52] }
  })

  let y = doc.lastAutoTable.finalY + 10
  doc.setFontSize(13)
  doc.text('Materialliste', 14, y)
  const bomRows = bom.aggregated.map((l) => [
    l.component,
    l.dimension,
    `${l.qty} ${l.unit}`,
    l.unitPriceNok.toFixed(2),
    l.sumNok.toFixed(2)
  ])
  autoTable(doc, {
    startY: y + 4,
    head: [['Komponent', 'Dimensjon', 'Antall', 'À-pris (NOK)', 'Sum (NOK)']],
    body: bomRows,
    foot: [['', '', '', 'TOTAL', bom.totalNok.toFixed(2)]],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [139, 94, 52] },
    footStyles: { fillColor: [240, 240, 240], textColor: 20, fontStyle: 'bold' }
  })

  y = doc.lastAutoTable.finalY + 10
  const issues = evaluateProject(project)
  if (issues.length > 0) {
    if (y > 240) {
      doc.addPage()
      y = 20
    }
    doc.setFontSize(13)
    doc.text('Sjekk og advarsler', 14, y)
    autoTable(doc, {
      startY: y + 4,
      head: [['Type', 'Melding']],
      body: issues.map((i) => [SEV_LABEL[i.severity], i.message]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [194, 65, 12] }
    })
  }

  const topdown = document.querySelector('#topdown-stage canvas')
  const sideview = document.querySelector('#sideview-stage canvas')
  if (topdown) {
    doc.addPage()
    doc.setFontSize(13)
    doc.text('Plantegning (ovenfra)', 14, 18)
    const dataUrl = topdown.toDataURL('image/png')
    const imgWidth = 180
    const imgHeight = (topdown.height / topdown.width) * imgWidth
    doc.addImage(dataUrl, 'PNG', 14, 24, imgWidth, imgHeight)
    if (sideview) {
      const yImg = 30 + imgHeight
      doc.setFontSize(13)
      doc.text('Sidesnitt', 14, yImg)
      const dataUrl2 = sideview.toDataURL('image/png')
      const imgHeight2 = (sideview.height / sideview.width) * imgWidth
      doc.addImage(dataUrl2, 'PNG', 14, yImg + 4, imgWidth, imgHeight2)
    }
  }

  doc.save(`${project.name || 'terrasse'}-prosjekt.pdf`)
}
