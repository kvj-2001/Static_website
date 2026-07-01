import { seedState } from '../data/seed'

const STORAGE_KEY = 'catalog-cms-static-state'

export const loadState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return seedState
    }
    return JSON.parse(raw)
  } catch {
    return seedState
  }
}

export const saveState = (state) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
