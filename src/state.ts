import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { knights } from './characters/knights.ts'
import type { KnightId } from './characters/knights.ts'
import { canonicalEffectId } from './effects/taxonomy.ts'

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

export const performanceModes = {
  Performance: {fps:10,max:7,budget:4},
  Balanced: {fps:15,max:12,budget:7},
  Quality: {fps:24,max:16,budget:10},
} as const
export interface GalleryPreferences {
  mode: keyof typeof performanceModes
  fps: number
  max: number
  hoverOnly: boolean
  animate: boolean
}
const defaultGallery: GalleryPreferences = { mode:'Balanced',...performanceModes.Balanced,hoverOnly:false,animate:true }

function readGallery(): GalleryPreferences {
  const raw=read('gallery') as Partial<GalleryPreferences> | null
  if (!raw || typeof raw.mode!=='string' || !Object.hasOwn(performanceModes,raw.mode)) return defaultGallery
  return {
    mode:raw.mode,
    fps:Math.min(30,Math.max(8,Number(raw.fps)||performanceModes[raw.mode].fps)),
    max:Math.min(24,Math.max(1,Number(raw.max)||performanceModes[raw.mode].max)),
    hoverOnly:raw.hoverOnly===true,animate:raw.animate!==false,
  }
}

export function usePreferences() {
  const [character,setCharacter] = useState<KnightId>(() => {
    const saved=read('character')
    return typeof saved==='string' && Object.hasOwn(knights,saved) ? saved as KnightId : 'iron'
  })
  useEffect(() => store('character',character),[character])
  const [gallery,setGallery] = useState(readGallery)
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

  useEffect(()=>store('gallery',gallery),[gallery])
  const toggleFavorite = useCallback((id: string) => setFavorites(current => {
    const updated = new Set(current)
    if (updated.has(id)) updated.delete(id)
    else updated.add(id)
    return updated
  }),[])
  return {
    character,setCharacter,gallery,setGallery,toggleFavorite,
    theme,
    favorites,
    toggleTheme: () => setTheme(current => current === 'dark' ? 'light' : 'dark'),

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
