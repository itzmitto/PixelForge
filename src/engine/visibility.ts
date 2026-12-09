type Change = (visible: boolean) => void
type Group = { observer: IntersectionObserver; listeners: Map<Element,Set<Change>>; states: Map<Element,boolean> }
const groups = new Map<Element | Document | null, Map<number,Group>>()

export function watchViewport(element: Element, change: Change, root: Element | Document | null = null, margin = 0) {
  let profiles = groups.get(root)
  if (!profiles) groups.set(root, profiles = new Map())
  let group = profiles.get(margin)
  if (!group) {
    const listeners = new Map<Element,Set<Change>>()
    const states = new Map<Element,boolean>()
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        const callbacks = listeners.get(entry.target)
        if (!callbacks) continue
        const current = entry.isIntersecting && entry.intersectionRatio >= (margin ? .001 : .025)
        if (states.get(entry.target)===current) continue
        states.set(entry.target,current)
        for (const notify of callbacks) notify(current)
      }
    },{ root,rootMargin:`${margin}px`,threshold:margin ? [.001] : [0,.025] })
    group = { observer,listeners,states }
    profiles.set(margin,group)
  }
  let callbacks = group.listeners.get(element)
  if (!callbacks) {
    group.listeners.set(element,callbacks=new Set())
    group.observer.observe(element)
  }
  callbacks.add(change)
  const active = group, profile = profiles, registered = callbacks
  if (active.states.has(element)) queueMicrotask(()=>{
    if (registered.has(change) && active.states.has(element)) change(active.states.get(element)!)
  })
  return ()=>{
    registered.delete(change)
    if (!registered.size) {
      active.listeners.delete(element)
      active.states.delete(element)
      active.observer.unobserve(element)
    }
    if (!active.listeners.size) {
      active.observer.disconnect()
      profile.delete(margin)
      if (!profile.size) groups.delete(root)
    }
  }
}

const pageListeners = new Set<()=>void>()
function pageChanged() {
  for (const listener of pageListeners) listener()
}
export function watchDocument(listener: ()=>void) {
  if (!pageListeners.size) document.addEventListener('visibilitychange',pageChanged)
  pageListeners.add(listener)
  return ()=>{
    pageListeners.delete(listener)
    if (!pageListeners.size) document.removeEventListener('visibilitychange',pageChanged)
  }
}

export function visibilityStats() {
  let visible = 0, offscreen = 0
  for (const profile of groups.values()) {
    const group = profile.get(0)
    if (!group) continue
    for (const element of group.listeners.keys()) {
      if (group.states.get(element)) visible++
      else offscreen++
    }
  }
  return { visible,offscreen }
}
