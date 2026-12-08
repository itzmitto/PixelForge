import { useEffect, useState, useSyncExternalStore } from 'react'
import { canonicalEffectId } from './effects/catalog.ts'

type Theme = 'dark' | 'light'

function read(key: string) {
  try {
    return JSON.parse(localStorage.getItem('pixelforge:' + key) ?? 'null') as unknown
  } catch {
    return null
  }
}

function store(key: string, value: unknown) {
  try {
    localStorage.setItem('pixelforge:' + key, JSON.stringify(value))
  } catch {
    // The preference still works for the current session when storage is unavailable.
  }
}

export function usePreferences() {
  const [theme, setTheme] = useState<Theme>(() => read('theme') === 'light' ? 'light' : 'dark')
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(() => {
    const saved = read('favorites')
    return new Set(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string').map(canonicalEffectId) : [])
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    store('theme', theme)
  }, [theme])
  useEffect(() => store('favorites', [...favorites]), [favorites])

  return {
    theme,
    favorites,
    toggleTheme: () => setTheme(current => current === 'dark' ? 'light' : 'dark'),
    toggleFavorite: (id: string) => setFavorites(current => {
      const updated = new Set(current)
      if (updated.has(id)) updated.delete(id)
      else updated.add(id)
      return updated
    }),
  }
}

const motionQuery = '(prefers-reduced-motion: reduce)'
function subscribeMotion(change: () => void) {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches)
}
