export const TERRAINS = {
  plen: {
    id: 'plen',
    label: 'Plen / gress',
    description: 'Gressbevokst jord. Vanlig hage. Fundament må sikres mot frost.',
    color: '#7cb342'
  },
  grus: {
    id: 'grus',
    label: 'Grus / pukk',
    description: 'Komprimert grus eller pukk. Drenerer godt — godt utgangspunkt.',
    color: '#bdbdbd'
  },
  asfalt: {
    id: 'asfalt',
    label: 'Asfalt / hardt dekke',
    description: 'Eksisterende hardt dekke. Ingen graving mulig — krev fundament som hviler oppå.',
    color: '#424242'
  },
  stein: {
    id: 'stein',
    label: 'Stein / fjell',
    description: 'Fjellgrunn. Bra bæreevne, men begrenser hvilke fundamenter som kan brukes.',
    color: '#9e9e9e'
  },
  leire: {
    id: 'leire',
    label: 'Leire / våt jord',
    description: 'Leirholdig grunn med dårlig drenering og frostfare.',
    color: '#a1887f'
  }
}

export const TERRAIN_OPTIONS = Object.values(TERRAINS)
