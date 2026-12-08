import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU } from '../../elemental-atlas-tools.ts'

const seed = 43086

export default {
  id: 'mana-weave', name: 'Mana Weave', category: 'Arcane', tags: ['Character Effects'],
  description: 'Interlocking magical threads orbit like a woven knot, with moving bright pulses.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 66, loop: true, palette: palettes.arcane,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      if(back)d.glow(0,0,49,43,.19);for(let strand=0;strand<3;strand++)for(let j=0;j<180;j++){const u=j/180*TAU,b=u+a+strand*TAU/3,x=43*Math.sin(b*2),y=32*Math.sin(b*3+.4);const front=Math.cos(b)>0;if(front===back)continue;const bright=.25+.75*Math.sin(u*4-a*3+strand)**8;d.dot(x,y,1.3,2,.72);d.pixel(x,y,4,bright);if(j%12===0&&bright>.7)d.flare(x,y,3,bright)}
    },
  },
} satisfies AuthoredEffect
