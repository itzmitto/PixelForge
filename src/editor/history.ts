import { useCallback, useState } from 'react'

export function useHistory<T>(initial: T) {
  const [state,setState] = useState({ value:initial, past:[] as T[], future:[] as T[], group:'', time:0 })
  const change = useCallback((update: T | ((value: T) => T), group = '') => {
    const time = Date.now()
    setState(current => {
      const value = typeof update==='function' ? (update as (value: T) => T)(current.value) : update
      if (Object.is(value,current.value)) return current
      const merge = group && group===current.group && time-current.time<650
      return { value, past:merge ? current.past : [...current.past.slice(-39),current.value], future:[], group,time }
    })
  },[])
  function undo() {
    setState(current => current.past.length ? { ...current, value:current.past.at(-1)!, past:current.past.slice(0,-1),
      future:[current.value,...current.future], group:'' } : current)
  }
  function redo() {
    setState(current => current.future.length ? { ...current, value:current.future[0], past:[...current.past,current.value],
      future:current.future.slice(1), group:'' } : current)
  }
  const reset = useCallback((value: T) => setState({ value,past:[],future:[],group:'',time:0 }),[])
  return { value:state.value, change, undo, redo, reset, canUndo:!!state.past.length, canRedo:!!state.future.length }
}

export function editorShortcut(event: KeyboardEvent) {
  const target = event.target
  if (target instanceof HTMLElement && (target.isContentEditable || target.matches('textarea,select,input:not([type="range"]):not([type="checkbox"])'))) return
  const key = event.key.toLowerCase()
  if (event.ctrlKey || event.metaKey) {
    if (key==='z') return event.shiftKey ? 'redo' : 'undo'
    if (key==='y' && event.ctrlKey) return 'redo'
    if (key==='s') return 'save'
    return
  }
  if (event.altKey) return
  if (target instanceof HTMLElement && target.matches('input[type="range"]') && ['arrowleft','arrowright','home','end'].includes(key)) return
  if (key===' ' && target instanceof HTMLElement && target.closest('button,summary,input')) return
  return key
}
