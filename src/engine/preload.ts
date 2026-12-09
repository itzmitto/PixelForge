import { getEffect,loadEffect } from '../effects/library.ts'
import type { LibraryEntry } from '../effects/library.ts'
import { acquirePreview } from './preview-sprites.ts'

export const Intent = { visible:0,related:1,focus:2,press:3 } as const
const queued = new Map<string,{ entry:LibraryEntry; priority:number; time:number }>()
const running = new Set<string>()
const failures = new Map<string,number>()
let idle = 0
let selected = 0
let lastVisible = 0
const importCombatEditor = () => import('../effects/repertoire/effect.ts')
type Editor = Awaited<ReturnType<typeof importCombatEditor>>
let combatEditor: Promise<Editor> | undefined
let readyEditor: Editor | undefined
let latest: (() => void) | undefined

function loadCombatEditor() {
  return combatEditor ??= importCombatEditor().then(editor => { readyEditor=editor;return editor },error => { combatEditor=undefined;throw error })
}
export function warmSelection(entry: LibraryEntry) {
  const effect = getEffect(entry)
  if (effect && (!entry.target || readyEditor)) return { effect,configure:entry.target ? readyEditor?.configureCombatEffect : undefined }
}
function constrained() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }
  return device.connection?.saveData || /2g/.test(device.connection?.effectiveType ?? '') || (device.deviceMemory ?? 8)<=2
}

function drain(urgent = false) {
  if (document.hidden || selected) return
  const jobs = [...queued.values()].sort((a,b) => b.priority-a.priority || b.time-a.time)
  for (const { entry,priority,time } of jobs) {
    if (running.size>=2 || urgent && priority<Intent.press) break
    queued.delete(entry.id)
    if (warmSelection(entry) || Date.now()-time>3500) continue
    running.add(entry.id)
    const poster = priority>=Intent.focus && !constrained() ? acquirePreview(entry.preview,priority) : undefined
    if (poster) void poster.ready.catch(() => {})
    void Promise.all([loadEffect(entry),entry.target && loadCombatEditor()]).catch(() => {
      if (failures.size>=24) failures.delete(failures.keys().next().value!)
      failures.set(entry.id,Date.now())
    }).finally(() => { running.delete(entry.id);schedule() })
    if (poster) void poster.ready.then(poster.release,poster.release)
  }
}
function schedule() {
  if (idle || !queued.size || document.hidden || selected || running.size>=2) return
  const work = () => { idle=0;drain() }
  idle = typeof requestIdleCallback==='function' ? requestIdleCallback(work,{timeout:500}) : window.setTimeout(work,48)
}

export function preloadEffect(entry: LibraryEntry,priority: number) {
  if (document.hidden || running.has(entry.id) || warmSelection(entry) || Date.now()-(failures.get(entry.id) ?? 0)<10000 ||
    (priority<Intent.press && constrained())) return
  const now = Date.now()
  if (priority===Intent.visible && now-lastVisible<1800) return
  if (priority===Intent.visible) lastVisible=now
  const existing = queued.get(entry.id)
  queued.set(entry.id,{ entry,priority:Math.max(priority,existing?.priority ?? 0),time:now })
  if (queued.size>12) {
    const [lowest] = [...queued.values()].sort((a,b) => a.priority-b.priority || a.time-b.time)
    queued.delete(lowest.entry.id)
  }
  if (priority===Intent.press) drain(true)
  else schedule()
}

export function clearSpeculation() {
  for (const [id,job] of queued) if (job.priority<Intent.focus) queued.delete(id)
}

export function loadSelection(entry: LibraryEntry,signal: AbortSignal) {
  queued.delete(entry.id)
  return new Promise<readonly [Awaited<ReturnType<typeof loadEffect>>,Editor | undefined]>((resolve,reject) => {
    function start() {
      if (latest===start) latest=undefined
      if (signal.aborted) { reject(signal.reason);return }
      signal.removeEventListener('abort',cancel)
      selected++
      void Promise.all([loadEffect(entry),entry.target ? loadCombatEditor() : undefined]).then(resolve,reject).finally(() => {
        selected--
        if (latest) latest()
        else schedule()
      })
    }
    function cancel() {
      if (latest===start) latest=undefined
      reject(signal.reason)
    }
    if (selected<2 || warmSelection(entry) || running.has(entry.id)) start()
    else { latest=start;signal.addEventListener('abort',cancel,{once:true}) }
  })
}

export function preloadStats() { return { queued:queued.size,loading:running.size,selections:selected+Number(!!latest) } }
