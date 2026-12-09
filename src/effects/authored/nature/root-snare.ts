import { renderKnight } from '../../combat-knight-rig.ts'
import { pose, ready } from '../../../characters/animations/poses.ts'
import { poseAt } from '../../combat-actor.ts'
import { transformPainter } from '../../../engine/combat/transform.ts'
import type { PoseKey } from '../../combat-actor.ts'
import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU, ease, particles } from '../../elemental-atlas-tools.ts'

const struggle: readonly PoseKey[] = [
  [0,ready],[.2,pose({hip:[-2,-14],chest:[-5,-28],hand:[14,-32],frontFoot:[8,-7]})],
  [.45,pose({hip:[0,-12],chest:[4,-26],hand:[17,-27],rear:[-10,-24],frontFoot:[4,-3],backFoot:[-4,-3]})],
  [.71,pose({hip:[1,-13],chest:[-5,-30],hand:[5,-18],rear:[1,-21],frontFoot:[3,-2],backFoot:[-4,-2]})],[.91,ready],
]
const seed = 72297
const ps = particles(seed, 100)
export default {
  id: 'root-snare', name: 'Root Snare', category: 'Nature', tags: ['Impacts','Character Effects'], characters: true,
  description: 'Six crooked roots emerge and close inward over a target, shedding fragments.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 150, poster: 58, loop: false, palette: palettes.nature,
  program: {
    draw(p, phase, layer, c, _seed, view) {
      if (phase >= .97) return
            const t = phase
      const back = layer === 'back'
      const g = Math.min(1,t/.09) * (1-Math.max(0,(t-.72)/.25))**2
      const d = canvas(p, c)
      if(!back && view.characters)renderKnight(transformPainter(p,[0,33]),poseAt(struggle,t),t*3,g)
      if(back){d.glow(0,25,46,24,g*.14);for(let i=0;i<7;i++)d.cloud((i-3)*13,34,11,6,0,g*.3,i)}else{for(let i=0;i<6;i++){const b=i*TAU/6,u=ease((t-i*.045)/.4),x=Math.cos(b)*45,y=33+Math.sin(b)*12;let X=x,Y=y;for(let j=1;j<=36;j++){const v=j/36;if(v>u)break;const nx=x*(1-v*.85)+Math.sin(v*10+i)*4,ny=y-v*48+Math.sin(v*Math.PI)*-10;d.stroke(X,Y,nx,ny,3*(1-v)+.7,1,g);d.stroke(X,Y-1,nx,ny-1,.6,3,g);if(j%8===0)d.gem(nx,ny,9,2,b-v,g);X=nx;Y=ny}}d.spray(ps,0,29,(t-.66)/.31,g,56,.55,-13)}
    },
  },
} satisfies AuthoredEffect
