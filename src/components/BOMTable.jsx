import { useProjectStore } from '../store/projectStore.js'
import { calculateProjectBom } from '../domain/bomCalculator.js'
import { formatNok } from '../domain/pricing.js'

export default function BOMTable() {
  const project = useProjectStore((s) => s.project)
  const bom = calculateProjectBom(project)

  if (bom.aggregated.length === 0) {
    return (
      <div>
        <h3>Materialliste</h3>
        <div className="empty-state">Ingen seksjoner.</div>
      </div>
    )
  }

  return (
    <div>
      <h3>Materialliste ({bom.totalAreaM2} m²)</h3>
      <table className="bom-table">
        <thead>
          <tr>
            <th>Komponent</th>
            <th>Dim.</th>
            <th className="num">Antall</th>
            <th className="num">À</th>
            <th className="num">Sum</th>
          </tr>
        </thead>
        <tbody>
          {bom.aggregated.map((line, i) => (
            <tr key={i}>
              <td>{line.component}</td>
              <td>{line.dimension}</td>
              <td className="num">{line.qty} {line.unit}</td>
              <td className="num">{formatNok(line.unitPriceNok)}</td>
              <td className="num">{formatNok(line.sumNok)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={4}>Totalt</td>
            <td className="num">{formatNok(bom.totalNok)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
