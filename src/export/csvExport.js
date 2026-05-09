function escapeCsv(value) {
  if (value == null) return ''
  const s = String(value)
  if (s.includes(';') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export function exportBomCsv(project, bom) {
  const headers = ['Komponent', 'Dimensjon', 'Antall', 'Enhet', 'A-pris (NOK)', 'Sum (NOK)']
  const rows = bom.aggregated.map((line) => [
    line.component,
    line.dimension,
    line.qty,
    line.unit,
    line.unitPriceNok,
    line.sumNok
  ])
  rows.push(['', '', '', '', 'TOTAL', bom.totalNok])

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(';'))
    .join('\n')

  const bom_with_bom = '﻿' + csv
  const blob = new Blob([bom_with_bom], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${project.name || 'terrasse'}-materialliste.csv`
  a.click()
  URL.revokeObjectURL(url)
}
