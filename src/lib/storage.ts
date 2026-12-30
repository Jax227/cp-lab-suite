import type { Trial } from '../types'

const TRIALS_KEY = 'cp-lab-suite:trials'
const THEME_KEY = 'cp-lab-suite:theme'

export function loadTrials(): Trial[] {
  try {
    const raw = localStorage.getItem(TRIALS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (t): t is Trial =>
        t && typeof t.durationMin === 'number' && typeof t.powerW === 'number',
    )
  } catch {
    return []
  }
}

export function saveTrials(trials: Trial[]): void {
  try {
    localStorage.setItem(TRIALS_KEY, JSON.stringify(trials))
  } catch {
    /* ignore quota / privacy errors */
  }
}

export function loadTheme(): 'dark' | 'light' {
  try {
    const v = localStorage.getItem(THEME_KEY)
    if (v === 'light' || v === 'dark') return v
  } catch {
    /* ignore */
  }
  return 'dark'
}

export function saveTheme(theme: 'dark' | 'light'): void {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* ignore */
  }
}
