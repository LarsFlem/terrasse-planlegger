const STORAGE_KEY = 'terrasse_planlegger_v1'

export function saveToStorage(state) {
  try {
    const serialized = JSON.stringify({
      project: state.project,
      version: 1
    })
    localStorage.setItem(STORAGE_KEY, serialized)
  } catch (err) {
    console.error('Kunne ikke lagre prosjekt:', err)
  }
}

export function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed.project ?? null
  } catch (err) {
    console.error('Kunne ikke lese lagret prosjekt:', err)
    return null
  }
}

export function clearStorage() {
  localStorage.removeItem(STORAGE_KEY)
}

export function exportProjectAsJson(project) {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${project.name || 'terrasse-prosjekt'}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importProjectFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result)
        resolve(parsed)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = () => reject(new Error('Kunne ikke lese fil'))
    reader.readAsText(file)
  })
}
