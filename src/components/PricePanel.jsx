import { useProjectStore } from '../store/projectStore.js'
import { calculateProjectBom } from '../domain/bomCalculator.js'
import { EDITABLE_PRICE_FIELDS, formatNok } from '../domain/pricing.js'

export default function PricePanel() {
  const project = useProjectStore((s) => s.project)
  const updatePrices = useProjectStore((s) => s.updatePrices)
  const bom = calculateProjectBom(project)

  const pricePerM2 = bom.totalAreaM2 > 0 ? bom.totalNok / bom.totalAreaM2 : 0

  return (
    <div>
      <h3>Pris-estimat</h3>
      <div className="price-row">
        <span>Material totalt</span>
        <span>{formatNok(bom.totalNok)}</span>
      </div>
      <div className="price-row">
        <span>Pr. m²</span>
        <span>{formatNok(pricePerM2)}</span>
      </div>
      <div className="price-row total">
        <span>Estimert totalt</span>
        <span>{formatNok(bom.totalNok)}</span>
      </div>

      <h3 style={{ marginTop: 14 }}>Justerbare priser</h3>
      {EDITABLE_PRICE_FIELDS.map((f) => (
        <div className="price-row" key={f.key}>
          <span>{f.label}</span>
          <input
            type="number"
            step="0.1"
            value={project.prices[f.key] ?? ''}
            onChange={(e) => updatePrices({ [f.key]: Number(e.target.value) })}
          />
        </div>
      ))}
      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>
        Priser er veiledende. Justér basert på lokale tilbud.
      </div>
    </div>
  )
}
