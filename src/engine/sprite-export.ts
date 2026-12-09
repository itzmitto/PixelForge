import type { Effect } from '../effects/catalog.ts'
import type { Presentation } from './program.ts'
import { createAtlas, standardExport } from './export/atlas.ts'
import type { AtlasOptions, RenderSet } from './export/atlas.ts'
import { zip } from './export/zip.ts'

export { spriteSheetLayout } from './export/atlas.ts'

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
  return new Promise<Blob>((resolve,reject)=>{
    canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error('PNG encoding failed')),'image/png')
  })
}

async function encoded(atlas: ReturnType<typeof createAtlas>, sheet: boolean, individual: boolean) {
  const [width,height]=atlas.size
  const target=sheet ? canvas(atlas.layout.width,atlas.layout.height) : undefined
  const cell=individual ? canvas(width,height) : undefined
  const src=(target ?? cell)!
  const rgba=src.ctx.createImageData(width,height)
  const entries: { name:string; data:Blob }[]=[]
  try {
    for(let i=0;i<atlas.count;i++){
      rgba.data.set(atlas.render(i))
      const {x,y}=atlas.metadata.frames[i].frame
      target?.ctx.putImageData(rgba,x,y)
      if(cell){
        cell.ctx.putImageData(rgba,0,0)
        entries.push({name:`frames/${atlas.file(i)}`,data:await png(cell.element)})
      }
      if(i%8===7)await new Promise<void>(resolve=>setTimeout(resolve,0))
    }
    if(target)entries.unshift({name:`${atlas.name}.png`,data:await png(target.element)})
    return entries
  } finally {
    if(target)target.element.width=0
    if(cell)cell.element.width=0
  }
}

export async function exportAnimation(effect: Effect, presentation: Presentation, options: AtlasOptions) {
  const atlas=createAtlas(effect,presentation,options)
  const json=(layer: typeof atlas)=>({ name:`${layer.name}.json`,data:new Blob([JSON.stringify(layer.metadata,null,2)],{type:'application/json'}) })
  if(options.mode==='json')return json(atlas)
  const entries=await encoded(atlas,options.mode!=='frames',options.mode==='frames'||options.mode==='complete')
  if(options.mode==='sheet')return entries[0]
  if(options.mode!=='frames')entries.push(json(atlas))
  if(options.mode==='complete' && options.separated && 'program' in effect && effect.combat){
    const layers: RenderSet[]=['character','weapon','target','ground','back','front','light']
    for(const set of layers){
      const layer=createAtlas(effect,presentation,{...options,set})
      const files=[...await encoded(layer,true,false),json(layer)]
      entries.push(...files.map(file=>({...file,name:`layers/${file.name}`})))
    }
  }
  return {name:`${atlas.name}${options.mode==='frames'?'-frames':''}.zip`,data:await zip(entries)}
}

export async function renderSpriteSheet(effect: Effect, presentation: Presentation) {
  return (await exportAnimation(effect,presentation,{...standardExport,mode:'sheet',timing:'native'})).data
}
