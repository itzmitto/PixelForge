type Change = (visible: boolean) => void
type Group = { observer: IntersectionObserver; listeners: Map<Element,Set<Change>> }
const groups = new Map<Element | Document | null, Map<number,Group>>()

export function watchViewport(element: Element, change: Change, root: Element | Document | null = null, margin = 0) {
  let profiles = groups.get(root)
  if (!profiles) groups.set(root, profiles = new Map())
  let group = profiles.get(margin)
  if (!group) {
    const listeners = new Map<Element,Set<Change>>()
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        const callbacks = listeners.get(entry.target)
        if (!callbacks) continue
        for (const notify of callbacks) notify(entry.isIntersecting && entry.intersectionRatio >= (margin ? .001 : .025))
      }
    },{ root,rootMargin:`${margin}px`,threshold:margin ? [.001] : [0,.025] })
    group = { observer,listeners }
    profiles.set(margin,group)
  }
  let callbacks = group.listeners.get(element)
  if (!callbacks) {
    group.listeners.set(element,callbacks=new Set())
    group.observer.observe(element)
  }
  callbacks.add(change)
  const active = group, profile = profiles, registered = callbacks
  return ()=>{
    registered.delete(change)
    if (!registered.size) {
      active.listeners.delete(element)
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
