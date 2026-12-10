import type { Effect } from '../../effects/catalog.ts'
import { prepareScene, stageGeometry, statusPalette } from '../combat/scene.ts'
import { getArmor } from '../../characters/armor.ts'
import { knights } from '../../characters/knights.ts'
import { standardCombat } from '../combat/settings.ts'
import type { SceneLayer } from '../combat/timeline.ts'
import { Raster, Painter, ink } from '../painter.ts'
import { FPS } from '../pixels.ts'
import type { Palette, Point, Resolution } from '../pixels.ts'
import { applyAppearance } from '../appearance.ts'
import { createRasterRenderer } from '../program.ts'
import type { Presentation } from '../program.ts'

import type { AtlasOptions, RenderSet } from './options.ts'
export * from './options.ts'

const layers: Record<Exclude<RenderSet,'combat'>, readonly SceneLayer[]> = {
  character:['character'],equipped:['character','weapon'],weapon:['weapon','light'],spell:['back','front','light'],target:['target','light'],
  ground:['ground'],back:['back','light'],front:['front','light'],light:['ground','back','character','weapon','target','front','light'],
}
const maxPixels = 40_000_000

function integer(name: string, value: number, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max) throw new RangeError(`${name} must be between ${min} and ${max}`)
  return value
}

export function spriteSheetLayout(frames: number, width: number, height: number, columns = 10, padding = 0) {
  columns = Math.min(columns, frames)
  return { columns, width: (width+2*padding)*columns, height: (height+2*padding)*Math.ceil(frames/columns) }
}

export function createAtlas(effect: Effect, presentation: Presentation, options: AtlasOptions) {
  const scale=integer('Scale',options.scale,1,6)
  const padding=integer('Padding',options.padding,0,64)
  const project='program' in effect ? effect.timelineCombat : undefined
  const settings=presentation.combat ?? project?.settings ?? standardCombat
  const action='program' in effect ? effect.combat : undefined
  const geometry=action ? stageGeometry(settings) : undefined
  const sourceSize=geometry?.size ?? effect.size
  const baseWidth=options.width || sourceSize[0], baseHeight=options.height || sourceSize[1]
  const width=integer('Frame width',baseWidth,8,1024)*scale
  const height=integer('Frame height',baseHeight,8,1024)*scale
  const isolated = options.set==='character' || options.set==='equipped' || options.set==='weapon'
  const animation = action && ('clip' in action || settings.animation!=='action')
  const applied = options.set==='combat' ? settings : { ...settings,layers:layers[options.set],
    actorX:animation && isolated ? settings.actorX ?? 38 : settings.actorX,showActor:true,showTarget:true,ground:true }
  const seed = settings.seed ?? presentation.seed ?? ('program' in effect ? effect.seed : 0)
  const scene=action ? prepareScene(action,applied,seed) : undefined
  const fps=integer('FPS',options.fps,1,120)
  const native=scene?.duration ?? effect.frames/('program' in effect ? effect.fps ?? FPS : FPS)
  const duration=options.timing==='native' ? native : options.timing==='custom' ? options.seconds : options.count/fps
  if (!Number.isFinite(duration) || duration<=0 || duration>3600) throw new RangeError('Duration must be between one frame and one hour')
  const count=integer('Frame count',options.timing==='frames' ? options.count : Math.ceil(duration*fps-1e-8),1,12000)
  const cellW=width+2*padding,cellH=height+2*padding
  const columns=Math.min(count,integer('Columns',options.columns,1,240),Math.floor(8192/cellW),Math.floor(maxPixels/(cellW*cellH)))
  if (!columns || cellH>8192) throw new RangeError('Frame and padding exceed the atlas page size.')
  const rows=Math.min(Math.floor(8192/cellH),Math.floor(maxPixels/(cellW*cellH*columns)))
  const pageSize=rows*columns
  const pages=Array.from({ length:Math.ceil(count/pageSize) },(_,i) => {
    const start=i*pageSize, end=Math.min(start+pageSize,count)
    return {start,end,...spriteSheetLayout(end-start,width,height,columns,padding)}
  })
  const layout=pages[0]
  const palette: Palette = presentation.palette ?? (scene && settings.element !== 'original' ? statusPalette[scene.status] : effect.palette)
  const origin: Point = geometry?.origin ?? ('program' in effect ? effect.origin : [Math.floor(sourceSize[0]/2),Math.floor(sourceSize[1]/2)])
  const raster = new Raster(sourceSize)
  const painter = new Painter(raster,origin)
  const renderer = !scene && 'program' in effect ? createRasterRenderer(effect,{ ...presentation,seed,palette,sceneLayers:options.set==='combat' ? undefined : layers[options.set] },()=>raster) : undefined
  const legacyPainter = !scene && !renderer ? new Painter(raster) : undefined
  const styled = presentation.appearance ? applyAppearance(painter,presentation.appearance) : painter
  const crop = animation && baseHeight<sourceSize[1] && baseHeight<100
  const offset: Point = [Math.floor((baseWidth-sourceSize[0])/2),crop ? baseHeight-8-origin[1] : Math.floor((baseHeight-sourceSize[1])/2)]
  const actorRoot=scene?.animation ? scene.poseAt(0).body.root*(settings.facing==='left'?-1:1) : 0
  const pivot = { x:(origin[0]+offset[0]+actorRoot)*scale,y:(origin[1]+offset[1])*scale }
  const nativeLoop = scene?.loop ?? effect.loop
  const loopMode = !options.loopMode || options.loopMode==='source' ? (nativeLoop?'loop':'one-shot') : options.loopMode
  const loop = loopMode!=='one-shot' 
  const animationId=scene?.animation ? `knight-${scene.animation.toLowerCase()}` : effect.id
  const file = (index: number) => `${animationId}-${String(index).padStart(3,'0')}.png`
  const frames = Array.from({length:count},(_,i) => {
    const page=Math.floor(i/pageSize),slot=i%pageSize,cols=pages[page].columns
    const x=(slot%cols)*cellW+padding, y=Math.floor(slot/cols)*cellH+padding
    return { filename:file(i),...(pages.length>1 ? {page} : {}),frame:{x,y,w:width,h:height},rotated:false,trimmed:false,
      spriteSourceSize:{x:0,y:0,w:width,h:height},sourceSize:{w:width,h:height},
      duration:Math.round(Math.min(duration,(i+1)/fps)*1000)-Math.round(i/fps*1000),
    }
  })
  const background = options.background ? ink(options.background) : undefined
  const sourceTime = (i: number) => i/fps * native / duration
  const indexAt = (time: number) => Math.min(count-1,Math.max(0,Math.ceil(time/native*duration*fps-1e-8)))
  const markers = (scene?.markers ?? ('program' in effect ? effect.markers : undefined) ?? []).map(event => {
    const marker = { stop:undefined,at:undefined,...event }
    return { ...marker,time:marker.time/native*duration,
    stop:marker.stop===undefined ? undefined : marker.stop/native*duration,
    frame:indexAt(marker.time),
    at:marker.at && {x:(origin[0]+offset[0]+marker.at[0]*(settings.facing==='left'?-1:1))*scale,y:pivot.y+marker.at[1]*scale},
  } })
  const sockets = (scene || project) && frames.map((_,i) => {
    const pins=scene?.sockets(sourceTime(i)) ?? project?.sockets(sourceTime(i))
    const toAtlas=([x,y,z]: readonly number[])=>({x:(x+offset[0])*scale,y:(y+offset[1])*scale,z:z*scale})
    return pins ? { weapon:toAtlas(pins.weapon),shield:toAtlas(pins.shield),cape:toAtlas(pins.cape) } : null
  })
  const character = (scene || project) && knights[settings.knight]
  const armor=scene?.armor ?? (project && getArmor(settings.knight,settings.armor))
  const name = `${scene?.animation ? settings.knight+'-'+animationId.replace(/^knight-/, '') : animationId}${options.set === 'combat' ? '' : '-'+options.set}`
  const sheetFile = (page:number) => `${name}${pages.length>1 ? '-'+String(page+1).padStart(2,'0') : ''}.png`
  const metadata = {
    frames,
    meta:{
      app:'PixelForge',version:'2.0',image:sheetFile(0),format:'RGBA8888',
      size:{w:layout.width,h:layout.height},scale:String(scale),
      ...(pages.length>1 ? { pages:pages.map((page,i) => ({image:sheetFile(i),from:page.start,to:page.end-1,size:{w:page.width,h:page.height}})) } : {}),
      frameTags:[{ name:animationId,from:0,to:count-1,direction:loopMode==='ping-pong'?'pingpong':'forward' }],
      pixelforge:{
        animationId,displayName:effect.name,fps,frameCount:count,duration,nativeDuration:native,loop,loopMode,pivot,
        category:effect.category,element:scene?.status ?? effect.category,weapon:scene?.weapon,target:(project || scene && !scene.animation) ? settings.targetCharacter ?? settings.target : undefined,
        weaponSockets:sockets,phaseMarkers:markers,hitEvents:markers.filter(m=>m.type==='contact'),
        impactFrameIndices:markers.filter(m=>m.type==='contact').map(m=>m.frame),
        hitStopTimings:markers.filter(m=>m.type==='impact freeze').map(m=>({frame:m.frame,time:m.time,duration:m.stop})),
        projectileReleaseFrames:markers.filter(m=>m.type==='release').map(m=>m.frame),
        palette,seed,characterVariant:character ? settings.knight : undefined,orientation:settings.facing,
        character:character && { id:settings.knight,name:character[0],category:character[1],armorClass:character[2],
          facing:settings.facing,view:settings.view ?? 'three-quarter' },
        armorPalette:armor && { metal:armor.metal,cape:armor.cloth,fabric:armor.fabricRamp,
          leather:armor.leatherRamp,ornament:armor.trimRamp,visor:armor.visor },
        layers:scene || project ? applied.layers : undefined,renderSet:options.set,columns:layout.columns,padding,
      },
    },
  }
  const raw=new Uint8ClampedArray(sourceSize[0]*sourceSize[1]*4)
  const output=new Uint8ClampedArray(width*height*4)

  return {
    name,count,layout,pages,sheetFile,metadata,file,size:[width,height] as Resolution,
    render(index: number) {
      integer('Frame',index,0,count-1)
      const t=sourceTime(index)
      if(scene){
        raster.clear()
        for(const layer of ['back','front'] as const)scene.draw(styled,t,layer,palette,options.set==='combat' ? presentation.characters ?? true : true)
      } else if(renderer)renderer.renderTime(t)
      else if('draw' in effect && legacyPainter){
        raster.clear()
        effect.draw((presentation.appearance ? applyAppearance(legacyPainter,presentation.appearance,origin) : legacyPainter).context,t/native,palette,sourceSize)
      }
      if(options.set==='light')raster.color.fill(0)
      raster.composite(raw,background)
      if (width===sourceSize[0] && height===sourceSize[1] && scale===1) return raw
      output.fill(0)
      for (let y=0;y<height;y++) {
        const sy=Math.floor(y/scale)-offset[1]
        for (let x=0;x<width;x++) {
          const sx=Math.floor(x/scale)-offset[0]
          const dest=(y*width+x)*4
          if(sx>=0 && sy>=0 && sx<sourceSize[0] && sy<sourceSize[1]){
            const src=(sy*sourceSize[0]+sx)*4
            output[dest]=raw[src];output[dest+1]=raw[src+1];output[dest+2]=raw[src+2];output[dest+3]=raw[src+3]
          } else if(background){
            output[dest]=background[0];output[dest+1]=background[1];output[dest+2]=background[2];output[dest+3]=255
          }
        }
      }
      return output
    },
  }
}
