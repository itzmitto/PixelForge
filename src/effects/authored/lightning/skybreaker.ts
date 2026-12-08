import type { AuthoredEffect } from '../../catalog.ts'
import { TAU, sat, ease, smooth, blue, plot, channel, trace, light, channelLight, flash, sparks, spray, haze } from '../../lightning-pack-tools.ts'
import type { Point } from '../../../engine/pixels.ts'

const burst = sparks(9134, 78)
export default {
  id: 'skybreaker', name: 'Skybreaker', category: 'Lightning', tags: ['Impacts'],
  description: 'A descending stepped leader detonates into a forked lightning strike and glowing ground fractures.',
  size: [192, 224], origin: [96, 112], seed: 33325, span: 2,
  frames: 90, poster: 30, loop: false, palette: blue,
  program: {
    draw(p, phase, layer, c, seed) {

      if(phase>=.97)return
      const t=phase, charge=smooth(t/.25), age=(t-.30)/.67
      const root:Point=[0,67], top:Point=[-15,-87]
      const trunk=channel(top,root,seed,.11,5)
      const strike=t<.30?0:Math.max(0,1-(t-.30)/.36)**1.25*(.72+.28*Math.sin(t*75)**2)
      const leader=t<.30?Math.max(0,(t-.15)/.15):1
      const end=Math.max(2,Math.ceil(trunk.length*leader))
      const visible=trunk.slice(0,end)
      if(layer==='back'){
        light(p,0,66,21,c,t<.30?charge*.28:Math.max(0,1-age)*.55,11)
        channelLight(p,visible,c,t<.30?charge*.07:strike*.28,16)
        if(t>.30)for(let k=0;k<8;k++){const a=k*TAU/8;const tip:Point=[Math.cos(a)*(10+ease(age)*53),67+Math.sin(a)*(3+ease(age)*12)];const path=channel(root,tip,seed+k*99,.17,3);trace(p,path,c,Math.max(0,1-age)**2*.7,.6,.7)}
        if(age>0)for(let i=0;i<5;i++)haze(p,(i-2)*7,61-age*17,6+age*7,4+age*5,c,Math.sin(Math.PI*sat(age))*.32,seed+i)
      }else{
        if(t>.12&&t<.67){trace(p,visible,c,t<.30?charge*.65:strike,t<.30?.45:2.05,t<.30?.8:1)
          for(let k=0;k<8;k++){const j=3+k*4;if(j>=visible.length)continue;const q=trunk[j];const side=k%2?1:-1;const tip:Point=[q[0]+side*(16+k%3*10),q[1]+14+k%2*10];trace(p,channel(q,tip,seed+k*113,.21,3),c,(t<.30?charge*.4:strike*.82),.5,.9)}
        }
        if(t<.30){const r=10+charge*15;for(let i=0;i<32;i++){const a=i*TAU/32; if(i%4!==0)plot(p,Math.cos(a)*r,67+Math.sin(a)*r*.24,c[3],charge*.65)}}
        if(age>=0){flash(p,0,67,9*Math.max(.2,1-age*4),c,Math.max(0,1-age*4));spray(p,c,burst,0,65,age,1,55,.52,-25);for(let j=2;j<trunk.length-2;j+=2){const [x,y]=trunk[j];const n=Math.sin(j*27.3);const a=Math.max(0,1-age*2.9)*.45;if(age>.16&&n>.0)plot(p,x+n*age*10,y-age*12,c[2],a)}}
      }

    },
  },
} satisfies AuthoredEffect
