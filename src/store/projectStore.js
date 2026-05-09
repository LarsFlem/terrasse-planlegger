import { create } from 'zustand'
import { saveToStorage, loadFromStorage } from '../storage/projectStorage.js'

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

function defaultSection(index = 1) {
  return {
    id: uid(),
    name: `Seksjon ${index}`,
    length: 4000,
    width: 2500,
    height: 400,
    shape: 'rectangle',
    position: { x: index * 100, y: index * 100 },
    rotation: 0,
    terrain: 'plen',
    slopePercent: 0,
    foundation: 'punktfundament',
    boardType: 'trykkimpregnert',
    boardDimension: '28x120',
    boardGap: 5,
    joistDimension: '48x148',
    joistSpacing: 600
  }
}

function defaultProject() {
  return {
    id: uid(),
    name: 'Nytt prosjekt',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sections: [defaultSection(1)],
    prices: {
      screwUnitPrice: 1.2,
      hangerUnitPrice: 18
    }
  }
}

let saveTimer = null
function debouncedSave(state) {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => saveToStorage(state), 500)
}

export const useProjectStore = create((set, get) => ({
  project: defaultProject(),
  selectedSectionId: null,

  loadFromStorage: () => {
    const stored = loadFromStorage()
    if (stored) {
      set({
        project: stored,
        selectedSectionId: stored.sections[0]?.id ?? null
      })
    } else {
      set((s) => ({ selectedSectionId: s.project.sections[0]?.id ?? null }))
    }
  },

  setProject: (project) => {
    set({ project, selectedSectionId: project.sections[0]?.id ?? null })
    debouncedSave({ project })
  },

  newProject: () => {
    const project = defaultProject()
    set({ project, selectedSectionId: project.sections[0].id })
    debouncedSave({ project })
  },

  setProjectName: (name) => {
    const project = { ...get().project, name, updatedAt: new Date().toISOString() }
    set({ project })
    debouncedSave({ project })
  },

  addSection: () => {
    const current = get().project
    const newSection = defaultSection(current.sections.length + 1)
    const project = {
      ...current,
      sections: [...current.sections, newSection],
      updatedAt: new Date().toISOString()
    }
    set({ project, selectedSectionId: newSection.id })
    debouncedSave({ project })
  },

  removeSection: (sectionId) => {
    const current = get().project
    const sections = current.sections.filter((s) => s.id !== sectionId)
    const project = { ...current, sections, updatedAt: new Date().toISOString() }
    set({
      project,
      selectedSectionId:
        get().selectedSectionId === sectionId
          ? sections[0]?.id ?? null
          : get().selectedSectionId
    })
    debouncedSave({ project })
  },

  selectSection: (sectionId) => set({ selectedSectionId: sectionId }),

  updateSection: (sectionId, updates) => {
    const current = get().project
    const sections = current.sections.map((s) =>
      s.id === sectionId ? { ...s, ...updates } : s
    )
    const project = { ...current, sections, updatedAt: new Date().toISOString() }
    set({ project })
    debouncedSave({ project })
  },

  updatePrices: (priceUpdates) => {
    const current = get().project
    const project = {
      ...current,
      prices: { ...current.prices, ...priceUpdates },
      updatedAt: new Date().toISOString()
    }
    set({ project })
    debouncedSave({ project })
  },

  getSelectedSection: () => {
    const { project, selectedSectionId } = get()
    return project.sections.find((s) => s.id === selectedSectionId) ?? null
  }
}))
