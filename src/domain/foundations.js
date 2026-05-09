export const FOUNDATIONS = {
  punktfundament: {
    id: 'punktfundament',
    label: 'Punktfundament (betongplint)',
    description: 'Betongplint støpt i hull, ev. ferdigplint på avrettet grus. Vanligst for terrasser i hage.',
    type: 'discrete_posts',
    maxSpacingMm: 1800,
    typicalDepthMm: 600,
    frostSafe: false,
    suitableTerrains: ['plen', 'grus', 'leire'],
    pricePerUnit: 250
  },
  skruefundament: {
    id: 'skruefundament',
    label: 'Skruefundament',
    description: 'Stålskrue som skrus ned i bakken med drill. Ingen graving, raskt å sette opp.',
    type: 'discrete_posts',
    maxSpacingMm: 2000,
    typicalDepthMm: 1200,
    frostSafe: true,
    suitableTerrains: ['plen', 'grus', 'leire'],
    pricePerUnit: 450
  },
  støpte_søyler: {
    id: 'støpte_søyler',
    label: 'Støpte søyler (frostfri dybde)',
    description: 'Søyler støpt ned til frostfri dybde (~1m). Permanent og stabilt, krever graving.',
    type: 'discrete_posts',
    maxSpacingMm: 2400,
    typicalDepthMm: 1000,
    frostSafe: true,
    suitableTerrains: ['plen', 'grus', 'leire', 'stein'],
    pricePerUnit: 600
  },
  betongheller_grus: {
    id: 'betongheller_grus',
    label: 'Betongheller på avrettet grus',
    description: 'Heller (50x50 cm) lagt på komprimert grus. Enkelt og billig for lave terrasser.',
    type: 'discrete_posts',
    maxSpacingMm: 1500,
    typicalDepthMm: 200,
    frostSafe: false,
    suitableTerrains: ['plen', 'grus'],
    pricePerUnit: 120
  },
  strekkfundament: {
    id: 'strekkfundament',
    label: 'Strekkfundament (stripefundament)',
    description: 'Sammenhengende støpt fundament under hele bæringen. For tunge konstruksjoner.',
    type: 'continuous_strip',
    maxSpacingMm: 0,
    typicalDepthMm: 800,
    frostSafe: true,
    suitableTerrains: ['plen', 'grus', 'leire'],
    pricePerUnit: 1500
  },
  direkte_grus: {
    id: 'direkte_grus',
    label: 'Bjelkelag direkte på avrettet grus',
    description: 'Trykkimpregnerte bjelker direkte på pukk/grus. Bare for svært lave terrasser.',
    type: 'no_separate_supports',
    maxSpacingMm: 0,
    typicalDepthMm: 100,
    frostSafe: false,
    suitableTerrains: ['grus', 'asfalt', 'stein'],
    pricePerUnit: 0
  }
}

export const FOUNDATION_OPTIONS = Object.values(FOUNDATIONS)
