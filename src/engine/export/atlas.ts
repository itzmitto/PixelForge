import type { Effect } from '../../effects/catalog.ts'
import { prepareScene, statusPalette } from '../combat/scene.ts'
import { standardCombat } from '../combat/settings.ts'
import type { SceneLayer } from '../combat/timeline.ts'
import { Raster, Painter, ink } from '../painter.ts'
import { FPS } from '../pixels.ts'
import type { Palette, Point, Resolution } from '../pixels.ts'
import { createRasterRenderer } from '../program.ts'
import type { Presentation } from '../program.ts'

export const frameCounts = [12,24,30,48,60,90,120,180,240] as const
export const exportRates = [12,15,24,30,60] as const
export const exportModes = {
  sheet: 'PNG sprite sheet', json: 'JSON metadata', pair: 'PNG + JSON ZIP',
  frames: 'Individual PNG frames ZIP', complete: 'Complete animation ZIP',
} as const
export const renderSets = {
  combat: 'Full combat',character:'Character only',weapon:'Weapon only',spell:'Spell only',
  target:'Target reaction',ground:'Ground only',back:'Back effects',front:'Front effects',light:'Emissive light',
} as const
export type RenderSet = keyof typeof renderSets
export type ExportMode = keyof typeof exportModes

export interface AtlasOptions {
  count: number
  fps: number
  seconds: number
  timing: 'frames' | 'native' | 'custom'
  columns: number
  padding: number
  scale: number
  width: number
  height: number
  background: string | null
  mode: ExportMode
  set: RenderSet
  separated: boolean
}

export const standardExport: AtlasOptions = {
  count:60,fps:30,seconds:2,timing:'frames',columns:10,padding:0,scale:1,width:0,height:0,
  background:null,mode:'pair',set:'combat',separated:false,
}

const layers: Record<Exclude<RenderSet,'combat'>, readonly SceneLayer[]> = {
  character:['character'],weapon:['weapon','light'],spell:['back','front','light'],target:['target','light'],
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
  const sourceSize=effect.size
  const baseWidth=options.width || sourceSize[0], baseHeight=options.height || sourceSize[1]
  const width=integer('Frame width',baseWidth,8,1024)*scale
  const height=integer('Frame height',baseHeight,8,1024)*scale
  const settings=presentation.combat ?? standardCombat
  const action='program' in effect ? effect.combat : undefined
  const applied = options.set === 'combat' ? settings : { ...settings, layers:layers[options.set],
    showActor:true,showTarget:true,ground:true }
  const seed = settings.seed ?? presentation.seed ?? ('program' in effect ? effect.seed : 0)
  const scene=action ? prepareScene(action,applied,seed) : undefined
  const fps=integer('FPS',options.fps,1,120)
  const native=scene?.duration ?? effect.frames/('program' in effect ? effect.fps ?? FPS : FPS)
  const duration=options.timing==='native' ? native : options.timing==='custom' ? options.seconds : options.count/fps
  if (!Number.isFinite(duration) || duration<.05 || duration>30) throw new RangeError('Duration must be between 0.05 and 30 seconds')
  const count=integer('Frame count',options.timing==='frames' ? options.count : Math.ceil(duration*fps-1e-8),1,options.timing==='frames'?240:720)
  const layout=spriteSheetLayout(count,width,height,integer('Columns',options.columns,1,240),padding)
  if (width*height>maxPixels || options.mode!=='frames' && (layout.width*layout.height>maxPixels || layout.width>16384 || layout.height>16384)) {
    throw new RangeError('Atlas is too large. Reduce scale, frame size, frame count, or padding.')
  }
  const palette: Palette = presentation.palette ?? (scene && settings.element !== 'original' ? statusPalette[scene.status] : effect.palette)
  const origin: Point = 'program' in effect ? effect.origin : [Math.floor(sourceSize[0]/2),Math.floor(sourceSize[1]/2)]
  const raster = new Raster(sourceSize)
  const painter = new Painter(raster,origin)
  const renderer = !scene && 'program' in effect ? createRasterRenderer(effect,{ ...presentation, seed, palette },()=>raster) : undefined
  const legacyPainter = !scene && !renderer ? new Painter(raster) : undefined
  const offset: Point = [Math.floor((baseWidth-sourceSize[0])/2),Math.floor((baseHeight-sourceSize[1])/2)]
  const pivot = { x:(origin[0]+offset[0])*scale,y:(origin[1]+offset[1])*scale }
  const loop = scene?.loop ?? effect.loop
  const animationId=scene?.animation ? `knight-${scene.animation.toLowerCase()}` : effect.id
  const file = (index: number) => `${animationId}-${String(index).padStart(3,'0')}.png`
  const frames = Array.from({length:count},(_,i) => {
    const x=(i%layout.columns)*(width+2*padding)+padding, y=Math.floor(i/layout.columns)*(height+2*padding)+padding
    return { filename:file(i),frame:{x,y,w:width,h:height},rotated:false,trimmed:false,
      spriteSourceSize:{x:0,y:0,w:width,h:height},sourceSize:{w:width,h:height},
      duration:Math.round(Math.min(duration,(i+1)/fps)*1000)-Math.round(i/fps*1000),
    }
  })
  const background = options.background ? ink(options.background) : undefined
  const sourceTime = (i: number) => i/fps * native / duration
  const indexAt = (time: number) => Math.min(count-1,Math.max(0,Math.ceil(time/native*duration*fps-1e-8)))
  const markers = scene?.markers.map(marker => ({ ...marker, time:marker.time/native*duration,
    stop:marker.stop===undefined ? undefined : marker.stop/native*duration,
    frame:indexAt(marker.time),
    at:marker.at && {x:pivot.x+marker.at[0]*scale*(settings.facing==='left'?-1:1),y:pivot.y+marker.at[1]*scale},
  })) ?? []
  const sockets = scene && frames.map((_,i) => {
    const pins=scene.sockets(sourceTime(i))
    const project=([x,y,z]: number[])=>({x:(x+offset[0])*scale,y:(y+offset[1])*scale,z:z*scale})
    return { weapon:project(pins.weapon),shield:project(pins.shield),cape:project(pins.cape) }
  })
  const name = `${animationId}${options.set === 'combat' ? '' : '-'+options.set}`
  const metadata = {
    frames,
    meta:{
      app:'PixelForge',version:'2.0',image:`${name}.png`,format:'RGBA8888',
      size:{w:layout.width,h:layout.height},scale:String(scale),
      frameTags:[{ name:animationId,from:0,to:count-1,direction:'forward' }],
      pixelforge:{
        animationId,displayName:effect.name,fps,frameCount:count,duration,nativeDuration:native,loop,loopMode:loop?'loop':'one-shot',pivot,
        category:effect.category,element:scene?.status ?? effect.category,weapon:scene?.weapon,target:scene && !scene.animation ? settings.target : undefined,
        weaponSockets:sockets,phaseMarkers:markers,hitEvents:markers.filter(m=>m.type==='contact'),
        impactFrameIndices:markers.filter(m=>m.type==='contact').map(m=>m.frame),
        hitStopTimings:markers.filter(m=>m.type==='impact freeze').map(m=>({frame:m.frame,time:m.time,duration:m.stop})),
        projectileReleaseFrames:markers.filter(m=>m.type==='release').map(m=>m.frame),
        palette,seed,characterVariant:scene ? settings.knight : undefined,orientation:settings.facing,
        layers:scene ? applied.layers : undefined,renderSet:options.set,columns:layout.columns,padding,
      },
    },
  }
  const raw=new Uint8ClampedArray(sourceSize[0]*sourceSize[1]*4)
  const output=new Uint8ClampedArray(width*height*4)

  return {
    name,count,layout,metadata,file,size:[width,height] as Resolution,
    render(index: number) {
      integer('Frame',index,0,count-1)
      const t=sourceTime(index)
      if(scene){
        raster.clear()
        for(const layer of ['back','front'] as const)scene.draw(painter,t,layer,palette,options.set==='combat' ? presentation.characters ?? true : true)
        if(options.set==='light')raster.color.fill(0)
      } else if(renderer)renderer.renderTime(t)
      else if('draw' in effect && legacyPainter){
        raster.clear()
        effect.draw(legacyPainter.context,t/native,palette,sourceSize)
      }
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
