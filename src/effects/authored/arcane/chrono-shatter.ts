import type { AuthoredEffect } from '../../catalog.ts'
import type { Point } from '../../../engine/pixels.ts'
import { ink, seeded } from '../../../engine/painter.ts'

const seed = 937204
const rng = seeded(seed)
const TAU = Math.PI * 2
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t) }
const polar = (a: number, r: number): Point => [Math.cos(a) * r, Math.sin(a) * r]
const sectors = Array.from({ length: 16 }, (_, i) => ({
  a: i * TAU / 16, speed: .65 + rng() * .35,
  turn: (rng() - .5) * 2.4, chip: rng(),
}))
const sparks = Array.from({ length: 132 }, () => ({
  a: rng() * TAU, speed: .2 + rng() * .8,
  delay: rng() * .23, heat: rng(), wobble: rng() - .5,
}))
const cracks = Array.from({ length: 9 }, (_, i) => ({
  a: i * TAU / 9 + (rng() - .5) * .28,
  bends: Array.from({ length: 6 }, () => (rng() - .5) * .28),
}))

export default {
  id: 'chrono-shatter', name: 'Chrono Shatter', category: 'Arcane',
  tags: ['Impacts'],
  description: 'A gilded chronometer turns backwards, fractures into luminous glass blades, then collapses in a wave of broken time.',
  size: [192, 192], origin: [96, 96], seed, span: 2,
  frames: 180, poster: 74, loop: false,
  palette: ['#142c36', '#225967', '#359f9f', '#df9c48', '#ffe1a0', '#f4ffff'],
  program: {
    draw(p, phase, layer, c) {
      if (phase >= .975) return
      const appear = smooth(phase / .19)
      const charge = smooth((phase - .23) / .30)
      const hit = .53
      const age = clamp((phase - hit) / .44)
      const drift = 1 - (1 - age) ** 2
      const fade = (1 - smooth((age - .25) / .75)) * appear
      const blast = phase >= hit
      const s = .48 + appear * .52 - charge * .07
      const dial = 42 * s
      const rgba = c.map(ink)
      const hex = (i: number, a: number) => c[i] + Math.round(clamp(a) * 255).toString(16).padStart(2, '0')
      const dot = (x: number, y: number, i: number, a = 1) => {
        if (a > 0) p.plot(Math.round(x), Math.round(y), rgba[i], clamp(a))
      }
      const line = (a: Point, b: Point, i: number, op: number, w = 1) => {
        if (op > 0) p.line(a, b, hex(i, op), w)
      }
      const poly = (pts: readonly Point[], i: number, op: number) => {
        if (op > 0) p.polygon(pts, hex(i, op))
      }
      const arc = (r: number, a: number, b: number, i: number, op: number, w = 1) => {
        const n = Math.max(2, Math.ceil(Math.abs(b - a) * r / 1.6))
        for (let j = 0; j < n; j++) line(polar(a + (b-a)*j/n,r),polar(a+(b-a)*(j+1)/n,r),i,op,w)
      }
      const star = (x: number,y: number,r: number,op: number) => {
        line([x-r,y],[x+r,y],3,op)
        line([x,y-r],[x,y+r],4,op)
        dot(x,y,5,op)
        if(r>2){dot(x-1,y,4,op);dot(x+1,y,4,op)}
      }
      if (layer === 'back') {
        p.glow(0,0,58,58,[40,172,165],fade*(.20+charge*.26)*(blast?1-age:1))
        if (!blast) {
          // Broken outer escapement: twelve individually lit teeth.
          for (let k=0;k<12;k++) {
            const a=k*TAU/12+phase*1.6
            const pulse=.5+.5*Math.sin(phase*48-k*.9)
            arc(dial+9*s,a+.055,a+.39,1,appear*.8,3)
            arc(dial+10*s,a+.06,a+.38,3,appear*(.45+.4*pulse))
            const v=polar(a+.22,dial+14*s)
            star(v[0],v[1],1+Math.round(pulse*2),appear*(.25+.55*pulse))
          }
          // Deep glass face, shaded from top-left, kept translucent.
          p.ellipse(0,0,dial-2,dial-2,(x,y,d)=>{
            const light= .5 - (x+y)/(dial*5)
            const striation=Math.sin(x*.17+y*.26+phase*8)
            const i=d>.85?2:light+striation*.08>.53?1:0
            dot(x,y,i,appear*(d>.85?.52:.64))
            if(striation>.91&&d<.8)dot(x,y,2,appear*.12)
          })
        } else {
          // An expanding, discontinuous time-wave, not a solid ring.
          const r=22+drift*57
          for(let k=0;k<23;k++){
            const a=k*TAU/23+age*.3
            const op=fade*(1-age)*(.38+.55*Math.sin(k*8.6)**2)
            arc(r,a,a+.12,2,op,2)
            arc(r-2,a+.025,a+.095,4,op)
          }
          const flash=1-smooth(age/.20)
          if(flash>0)p.glow(0,0,47,47,[255,209,111],flash*.9)
        }
        return
      }
      if (!blast) {
        // Mechanical gold bezel with alternating bevel highlights.
        for(let k=0;k<32;k++){
          const a=k*TAU/32, b=(k+1)*TAU/32+.015
          arc(dial,a,b,0,appear,5)
          arc(dial-1,a,b,k<16?3:4,appear,3)
          arc(dial+1,a,b,k%4===0?5:3,appear,.9)
          arc(dial-5*s,a,b,2,appear*.8)
        }
        // Minute ticks and four prominent diamond-shaped cardinal markers.
        for(let k=0;k<60;k++){
          const a=k*TAU/60-Math.PI/2
          const major=k%5===0
          const end=polar(a,dial-7*s)
          line(polar(a,dial-(major?13:9)*s),end,major?4:2,appear*(major?1:.75),major?2:1)
          if(k%15===0){
            const center=polar(a,dial-17*s)
            const points=[polar(a,4*s),polar(a+Math.PI/2,2*s),polar(a+Math.PI,4*s),polar(a-Math.PI/2,2*s)].map(([x,y]):Point=>[x+center[0],y+center[1]])
            poly(points,3,appear);dot(center[0],center[1],5,appear)
          }
        }
        // Distinct hour and minute blades, rapidly reversing under pressure.
        const angle=-Math.PI/2-phase*4-charge**3*TAU*1.8
        for(const [a,r,w] of [[angle,31*s,2.4*s],[angle*.47+1.25,22*s,3.8*s]]){
          const tip=polar(a,r), tail=polar(a+Math.PI,6*s)
          const left=polar(a+Math.PI/2,w),right=polar(a-Math.PI/2,w)
          poly([tail,left,tip,right],0,appear)
          poly([polar(a+Math.PI,4*s),left,tip],3,appear)
          poly([right,tip,[0,0]],4,appear)
          line([0,0],tip,5,appear*.9)
          for(let j=1;j<=4;j++){
            const ghost=a+j*.12*charge
            line(polar(ghost,8*s),polar(ghost,r),2,appear*charge*(5-j)*.095)
          }
        }
        p.ellipse(0,0,4*s,4*s,(x,y,d)=>dot(x,y,d<.3?5:3,appear))
        // Cracks travel across the glass, then fork at irregular angles.
        for(const crack of cracks){
          const length=charge**1.5*dial
          let prev:Point=[0,0]
          for(let j=0;j<6;j++){
            const next=polar(crack.a+crack.bends[j],length*(j+1)/6)
            line(prev,next,0,charge*.9,2);line(prev,next,4,charge**2*.8)
            if(j===3&&charge>.5){const fork=polar(crack.a+.18,length*.87);line(next,fork,2,charge)}
            prev=next
          }
        }
        if(charge>.1)star(0,0,Math.round(3+charge*6),charge*.85)
      } else {
        // Sixteen separate pieces of the dial tumble away. Gold outer rim,
        // teal glass and narrow reflective fracture edges stay recognizable.
        for(const shard of sectors){
          const a=shard.a, travel=drift*(22+shard.speed*12)
          const center=polar(a,27+travel)
          const rot=age*shard.turn
          const transform=(q:Point):Point=>{
            const base=polar(a,27),x=q[0]-base[0],y=q[1]-base[1]
            return [center[0]+x*Math.cos(rot)-y*Math.sin(rot),center[1]+x*Math.sin(rot)+y*Math.cos(rot)]
          }
          const outer=40, inner=9+shard.chip*14, delta=.17
          const pts=[polar(a-delta,outer),polar(a+delta,outer),polar(a+.13,inner),polar(a-.09,inner-4)].map(transform)
          poly(pts,0,fade*.9);poly([pts[0],pts[1],pts[2]],1,fade*.9)
          poly([pts[0],pts[2],pts[3]],2,fade*.50)
          line(pts[0],pts[1],3,fade,3);line(pts[0],pts[1],4,fade*.9)
          line(pts[1],pts[2],5,fade*(.7-age*.35))
          line(pts[3],pts[0],2,fade*.9)
          const tickA=transform(polar(a,outer-4)),tickB=transform(polar(a,outer-10))
          line(tickA,tickB,4,fade,2)
        }
        // Releasing cross of light, tapered and fragmented at its tips.
        const flash=1-smooth(age/.22)
        if(flash>0){
          for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
            const r=8+Math.sin(Math.PI*clamp(age/.22))*51
            poly([[0,0],polar(a-.18,r*.42),polar(a,r),polar(a+.18,r*.42)],3,flash*.8)
            line([0,0],polar(a,r*.86),5,flash,2)
          }
          p.ellipse(0,0,4+flash*6,4+flash*6,(x,y,d)=>dot(x,y,d<.35?5:4,flash))
        }
        for(const spark of sparks){
          const u=clamp((age-spark.delay)/(1-spark.delay))
          if(u<=0||u>=1)continue
          const r=9+(1-(1-u)**2)*spark.speed*72
          const a=spark.a+spark.wobble*u*.3
          const pos=polar(a,r),tail=polar(a,r-(1-u)*(3+spark.heat*6))
          const op=fade*Math.sin(Math.PI*u)**.55
          line(tail,pos,spark.heat>.5?3:2,op*.8)
          dot(pos[0],pos[1],spark.heat>.83?5:4,op)
          if(spark.heat>.94)star(pos[0],pos[1],2,op)
        }
      }
      // Small floating clockwork sparks during charge.
      if(!blast)for(let k=0;k<40;k++){
        const particle=sparks[k],u=(phase*3+particle.delay*4)%1
        const r=(dial+8+u*13),a=particle.a-phase*1.2
        const pos=polar(a,r)
        dot(pos[0],pos[1],particle.heat>.7?4:2,appear*Math.sin(Math.PI*u)*(.4+charge*.5))
      }
    },
  },
} satisfies AuthoredEffect
