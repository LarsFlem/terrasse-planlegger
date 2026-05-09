export const BOARD_TYPES = {
  trykkimpregnert: {
    id: 'trykkimpregnert',
    label: 'Trykkimpregnert furu',
    description: 'Vanligst og rimeligst. Levetid 15-25 år ved riktig vedlikehold.',
    pricePerMeterMultiplier: 1.0,
    durabilityYears: 20,
    groundContactSafe: false
  },
  royal: {
    id: 'royal',
    label: 'Royalimpregnert',
    description: 'Trykkimpregnert + olje-impregnert. Mer fargestabil og mindre vedlikehold.',
    pricePerMeterMultiplier: 1.6,
    durabilityYears: 25,
    groundContactSafe: false
  },
  kjerneved_furu: {
    id: 'kjerneved_furu',
    label: 'Kjerneved av furu',
    description: 'Naturlig motstandsdyktig kjerneved, uten kjemikalier.',
    pricePerMeterMultiplier: 1.8,
    durabilityYears: 25,
    groundContactSafe: false
  },
  lerk: {
    id: 'lerk',
    label: 'Sibirsk lerk',
    description: 'Hardt og motstandsdyktig tre, gråner pent uten behandling.',
    pricePerMeterMultiplier: 2.0,
    durabilityYears: 30,
    groundContactSafe: false
  },
  kompositt: {
    id: 'kompositt',
    label: 'Kompositt (WPC)',
    description: 'Blanding av tre og plast. Lite vedlikehold, lang levetid.',
    pricePerMeterMultiplier: 3.0,
    durabilityYears: 30,
    groundContactSafe: true
  },
  termobehandlet: {
    id: 'termobehandlet',
    label: 'Termobehandlet (ThermoWood)',
    description: 'Varmebehandlet uten kjemikalier. Stabilt og motstandsdyktig.',
    pricePerMeterMultiplier: 2.5,
    durabilityYears: 30,
    groundContactSafe: false
  }
}

export const BOARD_DIMENSIONS = {
  '28x120': { id: '28x120', thicknessMm: 28, widthMm: 120, basePricePerMeterNok: 35, maxJoistSpacingMm: 600 },
  '28x145': { id: '28x145', thicknessMm: 28, widthMm: 145, basePricePerMeterNok: 42, maxJoistSpacingMm: 600 },
  '34x145': { id: '34x145', thicknessMm: 34, widthMm: 145, basePricePerMeterNok: 55, maxJoistSpacingMm: 700 },
  '45x145': { id: '45x145', thicknessMm: 45, widthMm: 145, basePricePerMeterNok: 75, maxJoistSpacingMm: 900 }
}

export const BOARD_TYPE_OPTIONS = Object.values(BOARD_TYPES)
export const BOARD_DIMENSION_OPTIONS = Object.values(BOARD_DIMENSIONS)
