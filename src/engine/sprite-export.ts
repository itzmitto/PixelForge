import type { Effect } from '../effects/catalog.ts'
import type { Presentation } from './program.ts'
import { createAtlas, standardExport } from './export/atlas.ts'
import type { AtlasOptions, RenderSet } from './export/atlas.ts'

export { spriteSheetLayout } from './export/atlas.ts'

type File = { name:string; data:Blob }
interface ExportJob { signal?: AbortSignal; progress?: (complete:number,total:number) => void }

function canvas(width: number, height: number) {
  const element=document.createElement('canvas')
  element.width=width
  element.height=height
  const ctx=element.getContext('2d')
  if(!ctx)throw new Error('Canvas is unavailable')
  ctx.imageSmoothingEnabled=false
  return { element,ctx }
}
function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG encoding failed')),'image/png'))
}
const yieldTask = () => new Promise<void>(resolve => setTimeout(resolve,0))

async function archive(entries: File[],signal?: AbortSignal) {
  signal?.throwIfAborted()
  if (typeof Worker==='function') {
    let worker: Worker | undefined
    try { worker = new Worker(new URL('./export/zip-worker.ts',import.meta.url),{ type:'module' }) } catch { /* Workers can be disabled by the host. */ }
    if (worker) {
      const active = worker
      const result = await new Promise<Blob | undefined>((resolve,reject) => {
        function finish(blob?: Blob,error?: unknown) {
          active.terminate()
          signal?.removeEventListener('abort',cancel)
          if (error) reject(error)
          else resolve(blob)
        }
        function cancel() { finish(undefined,signal?.reason) }
        signal?.addEventListener('abort',cancel,{once:true})
        active.onerror = () => finish()
        active.onmessage = event => finish(event.data.blob,event.data.error && new Error(event.data.error))
        try { active.postMessage(entries) } catch { finish() }
      })
      if (result) return result
    }
  }
  const { zip } = await import('./export/zip.ts')
  return zip(entries,signal)
}

export async function exportAnimation(effect: Effect, presentation: Presentation, options: AtlasOptions, job: ExportJob = {}) {
  job.signal?.throwIfAborted()
  const atlas=createAtlas(effect,presentation,options)
  const json=(layer: typeof atlas): File => ({ name:`${layer.name}.json`,data:new Blob([JSON.stringify(layer.metadata,null,2)],{type:'application/json'}) })
  if(options.mode==='json')return json(atlas)
  const sets: RenderSet[] = options.mode==='complete' && options.separated && 'program' in effect && (effect.combat || effect.timelineCombat)
    ? ['character','weapon','target','ground','back','front','light'] : []
  const total = atlas.count*(1+sets.length)
  let done = 0, bytes = 0
  let lastYield = performance.now()
  const entries: File[] = []
  function collect(file: File) {
    bytes += file.data.size
    if (bytes>700*1024*1024) throw new RangeError('Encoded export exceeds 700 MB. Export fewer frames or use a smaller scale.')
    entries.push(file)
  }
  async function encode(layer: typeof atlas, sheet: boolean, individual: boolean, directory = '') {
    const [width,height]=layer.size
    const cell=individual ? canvas(width,height) : undefined
    try {
      for (const [pageIndex,page] of layer.pages.entries()) {
        job.signal?.throwIfAborted()
        const target=sheet ? canvas(page.width,page.height) : undefined
        try {
          const rgba=(target ?? cell)!.ctx.createImageData(width,height)
          for (let i=page.start;i<page.end;i++) {
            job.signal?.throwIfAborted()
            rgba.data.set(layer.render(i))
            const { x,y }=layer.metadata.frames[i].frame
            target?.ctx.putImageData(rgba,x,y)
            if (cell) {
              cell.ctx.putImageData(rgba,0,0)
              collect({name:`frames/${layer.file(i)}`,data:await png(cell.element)})
            }
            done++
            if (performance.now()-lastYield>14) { job.progress?.(done,total);await yieldTask();lastYield=performance.now() }
          }
          if (target) collect({name:`${directory}${layer.sheetFile(pageIndex)}`,data:await png(target.element)})
        } finally { if (target) target.element.width=0 }
      }
    } finally { if (cell) cell.element.width=0 }
  }
  await encode(atlas,options.mode!=='frames',options.mode==='frames' || options.mode==='complete')
  job.signal?.throwIfAborted()
  if (options.mode==='sheet' && atlas.pages.length===1) { job.progress?.(total,total);return entries[0] }
  if (options.mode!=='frames') collect(json(atlas))
  for (const set of sets) {
    const layer=createAtlas(effect,presentation,{...options,set})
    await encode(layer,true,false,'layers/')
    const metadata=json(layer)
    collect({...metadata,name:`layers/${metadata.name}`})
  }
  job.progress?.(total,total)
  return { name:`${atlas.name}${options.mode==='frames' ? '-frames' : ''}.zip`,data:await archive(entries,job.signal) }
}

export async function renderSpriteSheet(effect: Effect, presentation: Presentation) {
  return (await exportAnimation(effect,presentation,{...standardExport,mode:'sheet',timing:'native'})).data
}
