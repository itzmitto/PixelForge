import { Painter } from '../../engine/painter.ts'
import type { RGBA } from '../../engine/painter.ts'
import { renderKnight } from '../combat-knight-rig.ts'
import type { Pose } from '../combat-actor.ts'
import { knights } from '../../characters/knights.ts'
import { pose } from '../../characters/animations/poses.ts'
import { wave } from './art.ts'
import type { Art } from './art.ts'

type Skin=(x:number,y:number,color:RGBA)=>RGBA | undefined
export function body(a:Art,t:number,skin?:Skin,x=0,y=0,alpha=1,selected?:Pose){
  if (!a.characters||alpha<=0)return
  const p = new class extends Painter {
    override plot(px:number,py:number,color:RGBA,opacity=1){
      const tone=skin?skin(px,py+27,color):color
      if(tone)a.p.plot(px+x,py+y+25,tone,opacity*a.fade*alpha)
    }
  }(a.p.raster,a.p.origin)
  const sway=wave(t)*1.5
  renderKnight(p,selected??pose({hip:[0,-16+sway],chest:[sway,-29],look:sway*.13,hand:[8,-22],rear:[-5,-22]}),t*Math.PI*2,1,undefined,undefined,knights.iron)
}
export function tint(color:RGBA,shade:RGBA,f:number):RGBA {
  return [color[0]+(shade[0]-color[0])*f,color[1]+(shade[1]-color[1])*f,color[2]+(shade[2]-color[2])*f,color[3]]
}
