import type { AuthoredEffect } from '../../catalog.ts'
import { canvas, palettes, TAU } from '../../elemental-atlas-tools.ts'

const seed = 45868

export default {
  id: 'spellbook-invocation', name: 'Spellbook Invocation', category: 'Arcane', tags: ['Character Effects'],
  description: 'An open hovering grimoire emits rising runes and turning magical pages.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 74, loop: true, palette: palettes.arcane,
  program: {
    draw(p, phase, layer, c) {
      const t = phase - Math.floor(phase)
      const back = layer === 'back'
      const a = t * TAU
      const d = canvas(p, c)
      const y=4*Math.sin(a);if(back){d.glow(0,y,48,42,.24);d.ring(0,35,32,.31,a*2,.55,3)}else{d.poly([[-33,y-12],[0,y-3],[33,y-12],[31,y+16],[0,y+23],[-31,y+16]],0,1);d.poly([[-29,y-13],[-5,y-9],[0,y-3],[0,y+18],[-28,y+11]],3,1);d.poly([[0,y-3],[5,y-9],[29,y-13],[28,y+11],[0,y+18]],4,1);for(let i=0;i<5;i++){d.stroke(-24,y-6+i*3,-6,y-2+i*3,.5,1,.85);d.stroke(6,y-2+i*3,24,y-6+i*3,.5,2,.85)}const turn=Math.sin(a*2);d.poly([[0,y-3],[turn*27,y-24],[turn*26,y+1],[0,y+18]],5,.8);for(let i=0;i<10;i++){const u=(t*2+i/10)%1,x=Math.sin(u*6+i)*22,Y=y-17-u*43;d.stroke(x-2,Y,x+2,Y,.5,4,Math.sin(Math.PI*u));d.stroke(x,Y-3,x,Y+3,.5,5,Math.sin(Math.PI*u))}}
    },
  },
} satisfies AuthoredEffect
