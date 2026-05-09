export const JOIST_DIMENSIONS = {
  '48x98': {
    id: '48x98',
    label: '48 × 98 mm',
    thicknessMm: 48,
    heightMm: 98,
    maxSpanMm: 1800,
    pricePerMeterNok: 35
  },
  '48x148': {
    id: '48x148',
    label: '48 × 148 mm',
    thicknessMm: 48,
    heightMm: 148,
    maxSpanMm: 2400,
    pricePerMeterNok: 55
  },
  '48x198': {
    id: '48x198',
    label: '48 × 198 mm',
    thicknessMm: 48,
    heightMm: 198,
    maxSpanMm: 3000,
    pricePerMeterNok: 80
  }
}

export const JOIST_OPTIONS = Object.values(JOIST_DIMENSIONS)

export const JOIST_SPACING_OPTIONS = [
  { value: 300, label: '300 mm (utsatte områder, snølast)' },
  { value: 400, label: '400 mm (kraftig — tynne bord eller terrasser med tung last)' },
  { value: 500, label: '500 mm' },
  { value: 600, label: '600 mm (standard for 28 mm bord)' },
  { value: 700, label: '700 mm (krever 34 mm eller tykkere bord)' },
  { value: 800, label: '800 mm (krever 45 mm bord)' }
]
