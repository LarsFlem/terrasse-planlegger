export const DEFAULT_PRICES = {
  boardPricePerMeter: null,
  joistPricePerMeter: null,
  foundationUnitPrice: null,
  screwUnitPrice: 1.2,
  hangerUnitPrice: 18
}

export const EDITABLE_PRICE_FIELDS = [
  { key: 'screwUnitPrice', label: 'Skrue (pr. stk)', unit: 'kr' },
  { key: 'hangerUnitPrice', label: 'Bjelkesko (pr. stk)', unit: 'kr' }
]

export function formatNok(value) {
  if (value == null || isNaN(value)) return '—'
  return new Intl.NumberFormat('nb-NO', {
    style: 'currency',
    currency: 'NOK',
    maximumFractionDigits: 0
  }).format(value)
}
