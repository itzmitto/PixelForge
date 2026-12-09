let enabled = false
let selection: { id: string; started: number; feedback?: number; prepared?: number; live?: number } | undefined
let rendering = 0
let simulation = 0
let particles = 0
let fps = 0

export function enableDiagnostics(value: boolean) { enabled = value }
export function diagnosticTime() { return enabled ? performance.now() : undefined }
export function startSelection(id: string) { if (enabled) selection = { id, started: performance.now() } }
export function selectionMilestone(id: string, key: 'feedback' | 'prepared' | 'live') {
  if (enabled && selection?.id === id && selection[key] === undefined) selection[key] = performance.now()-selection.started
}
export function recordRender(start: number, delta: number) {
  rendering = performance.now()-start
  if (delta > 0) fps = Math.round(1000/delta)
}
export function recordSimulation(start: number, count: number) { simulation = performance.now()-start; particles = count }
export function diagnosticSnapshot() { return { selection, rendering, simulation, particles, fps } }
