import { Painter, ink } from '../engine/painter.ts'
import type { RGB, RGBA } from '../engine/painter.ts'
import { add3, link, solveLimb, sub3, yaw } from '../engine/combat.ts'
import type { Vec3 } from '../engine/combat.ts'
import { clamp, mix } from '../engine/shapes.ts'
import { getArmor, materialRamps } from '../characters/armor.ts'
import type { CharacterArmor, Material } from '../characters/armor.ts'
import type { CharacterView } from '../characters/knights.ts'
import type { Pose } from './combat-actor.ts'

const viewAngles = { 'three-quarter':0,side:-.43,front:-1.42,rear:1.24 } satisfies Record<CharacterView,number>
export const viewAngle = (view?: CharacterView) => viewAngles[view ?? 'three-quarter']
const jointLine = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const axisAngle = (a: Vec3, b: Vec3) => Math.atan2(b[1]-a[1],b[0]-a[0])
const plateAngle = (a: Vec3, b: Vec3) => Math.atan2(a[0]-b[0],b[1]-a[1])
const local = (v: readonly [number, number], z = 0): Vec3 => [v[0], v[1], z]

function skeleton(pose: Pose) {
  const b = pose.build ?? getArmor().body
  const angle = viewAngle(pose.view)
  const lean = pose.chest[0] - pose.hip[0]
  const turn = .63 + (pose.turn ?? 0) - Math.max(-.3,Math.min(.35,(pose.hand[0]-12)*.026))
  const hipTurn = .41 + (pose.hipTurn ?? 0) - lean*.016
  const height = b.height
  const legLength = height*b.legs
  const armLength = height*b.arms
  const thigh = 9.8*legLength, shin = 9.7*legLength
  const feetY = Math.max(pose.frontFoot[1],pose.backFoot[1])
  const hipY = feetY+(pose.hip[1]-feetY)*legLength
  const pelvis: Vec3 = [pose.hip[0],hipY,0]
  const sides = [1,-1] as const
  const ankles = [local(pose.frontFoot,3.8*b.pelvis),local(pose.backFoot,-3.8*b.pelvis)]
  const sockets = sides.map(side => yaw([0,.35,side*3.9*b.pelvis],hipTurn))
  let groundHip = hipY
  ankles.forEach((ankle,i) => {
    const [x,y,z] = sockets[i]
    const stride = Math.hypot(pelvis[0]+x-ankle[0],z-ankle[2])
    if (stride < thigh+shin-.35) groundHip = Math.max(groundHip,ankle[1]-Math.sqrt((thigh+shin-.35)**2-stride*stride)-y)
  })
  const hips: Vec3 = [pelvis[0],groundHip,0]
  const chest = link(hips,[hips[0]+lean,hips[1]+pose.chest[1]-pose.hip[1],0],13*height*b.torso)
  const tilt = Math.atan2(chest[0]-hips[0],hips[1]-chest[1])
  const neck = add3(chest,[Math.sin(tilt)*4,-4.5*height,0])
  const nod = tilt*.36+(pose.look ?? 0)
  const head = add3(neck,[Math.sin(nod)*4,-4.9*b.head*height,.25])
  const shoulders = sides.map(side => add3(chest,yaw([-.65,-.8,side*5.7*b.shoulders],turn)))
  const reach = (v: Pose['hand'], z: number) => local([
    pose.chest[0]+(v[0]-pose.chest[0])*Math.sqrt(armLength),
    chest[1]+(v[1]-pose.chest[1])*armLength,
  ],z)
  const hands = [reach(pose.hand,4.8*b.shoulders),reach(pose.rear,(pose.rearDepth ?? -4)*b.shoulders)]
  const arms = sides.map((side,i) => {
    const shoulder = shoulders[i]
    const pole = i===0 ? sub3(reach(pose.elbow,7.4*b.shoulders),shoulder) : yaw([-2.4,5,side*3.7],turn)
    return solveLimb(shoulder,hands[i],pole,10.1*armLength,10.3*armLength)
  })
  const legs = sockets.map((socket,i) => solveLimb(add3(hips,socket),ankles[i],yaw([6,1,sides[i]*2],hipTurn),thigh,shin))
  const roll = pose.roll ?? 0
  const project = (point: Vec3): Vec3 => {
    const [x,y,z] = point
    const px=x-hips[0],py=y-hips[1]
    return add3(hips,yaw([px*Math.cos(roll)-py*Math.sin(roll),px*Math.sin(roll)+py*Math.cos(roll),z],angle))
  }
  const limbs = (limbs: typeof arms) => limbs.map(limb => ({start:project(limb.start),joint:project(limb.joint),end:project(limb.end)}))
  const finalArms = limbs(arms)
  return {
    root:Math.round(pose.root), pelvis:hips, chest:project(chest), neck:project(neck),head:project(head),
    arms:finalArms,legs:limbs(legs),
    feet:legs.map(leg => project(add3(leg.end,yaw([1.45*b.feet,-.12,0],hipTurn)))),
    turn:turn+angle,hipTurn:hipTurn+angle,nod:nod+roll,roll,
    sockets:{weapon:finalArms[0].end,shield:finalArms[1].end,cape:project(add3(chest,[-4.7,-2.8,-1.7]))},
  }
}
const rigs = new WeakMap<Pose, ReturnType<typeof skeleton>>()
export function solveKnight(pose: Pose) {
  let rig = rigs.get(pose)
  if (!rig) { rig=skeleton(pose);rigs.set(pose,rig) }
  return rig
}

type Surface = 'buckle' | 'armor' | 'trim' | 'leather' | 'cloth' | 'fabric' | 'mail' | 'bone' | 'face' | 'ember'
type Shape = 'round' | 'box' | 'bevel' | 'taper' | 'peak'
type Detail = 'face' | 'helm' | 'breast' | 'lame' | 'bracer' | 'belt' | 'fold' | 'feather' | 'crack' | 'scale' | 'none'
type Part = {
  center: Vec3; rx: number; ry: number; rz: number; c: number; s: number
  slope: number; surface: Surface; shape: Shape; turn: number; detail: Detail
}
let depths = new Float32Array(0)
let colors: (RGBA | undefined)[] = []
const outline = ink('#161626'), seam = ink('#262433')
const cavity = ink('#191620')
const skin = ['#30202b','#4d3234','#875849','#b38266','#dec0a0'].map(ink)
const pigments = new WeakMap<CharacterArmor, Record<Surface,RGBA[]>>()

function getPigments(armor: CharacterArmor) {
  let palette = pigments.get(armor)
  if (!palette) {
    palette = {
      buckle:armor.belt ? Array<RGBA>(5).fill(ink(armor.belt)) : armor.trimRamp.map(ink),armor:armor.metal.map(ink),trim:armor.trimRamp.map(ink),leather:armor.leatherRamp.map(ink),
      cloth:armor.cloth.map(ink),fabric:armor.fabricRamp.map(ink),
      mail:materialRamps.mail.map(ink),bone:materialRamps.bone.map(ink),face:skin,
      ember:[ink(armor.visor),ink(armor.visor),ink(armor.visor),ink(armor.visor),ink(armor.visor)],
    }
    pigments.set(armor,palette)
  }
  return palette
}

class KnightRaster {
  parts: Part[] = []
  volume(center: Vec3, rx: number, ry: number, rz: number, angle: number, surface: Surface, shape: Shape = 'round', detail: Detail = 'none', turn = 0, slope = 0) {
    this.parts.push({ center,rx,ry,rz,c:Math.cos(angle),s:Math.sin(angle),surface,shape,detail,turn,slope })
  }

  bone(a: Vec3, b: Vec3, width: number, surface: Surface, shape: Shape = 'bevel', detail: Detail = 'none', extension = .55) {
    this.volume(jointLine(a,b,.5),Math.max(.7,Math.hypot(b[0]-a[0],b[1]-a[1])/2+extension),width,width*.82,
      axisAngle(a,b),surface,shape,detail,0,(b[2]-a[2])/2)
  }

  render(p: Painter, root: number, opacity: number, attachments: readonly { grip: Vec3; draw?: (p: Painter) => void }[], armor: CharacterArmor, body: boolean) {
    const palette = getPigments(armor)
    const bounds = this.parts.map(({center:[x,y],c,s,rx,ry}) => {
      const w=Math.abs(c)*rx+Math.abs(s)*ry,h=Math.abs(s)*rx+Math.abs(c)*ry
      return [Math.ceil(x-w),Math.ceil(y-h),Math.floor(x+w),Math.floor(y+h)]
    })
    const left=Math.min(...bounds.map(b=>b[0]))-1,top=Math.min(...bounds.map(b=>b[1]))-1
    const w=Math.max(...bounds.map(b=>b[2]))-left+2,h=Math.max(...bounds.map(b=>b[3]))-top+2
    const length=w*h
    if (depths.length<length) { depths=new Float32Array(length);colors=new Array(length) }
    depths.fill(-Infinity,0,length)
    colors.fill(undefined,0,length)
    for (const [i,part] of this.parts.entries()) {
      const {center:[cx,cy,cz],c,s,rx,ry,rz,surface,shape,detail,turn,slope}=part
      const [x0,y0,x1,y1]=bounds[i]
      const metal = surface==='armor' || surface==='trim'
      const material: Material = surface==='armor' ? armor.material : surface==='trim' ? 'gold' :
        surface==='buckle' || surface==='fabric' || surface==='face' || surface==='ember' ? 'cloth' : surface
      const shine = material==='bone' || material==='cloth' || material==='leather' || material==='stone' ? .49 : .99-armor.roughness*.46
      const side = Math.sin(turn)
      const rear = side>.78
      for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++) {
        const dx=x-cx,dy=y-cy,u=(dx*c+dy*s)/rx,v=(dy*c-dx*s)/ry
        const au=Math.abs(u),av=Math.abs(v)
        const d=shape==='box' ? u**4+v**4 :
          shape==='bevel' ? Math.max(au,av,(au+av)*.67) :
          shape==='taper' ? Math.max(av,au/(.78-v*.21),(au+av)*.59) :
          shape==='peak' ? Math.max(av,au/(.81+v*.54),(au+av)*.62) : u*u+v*v
        if (d>1) continue
        const nz=Math.sqrt(1-d),z=cz+nz*rz+u*slope+side*u*1.1
        const index=(y-top)*w+x-left
        if (z<depths[index]) continue
        const nx=u*c-v*s,ny=u*s+v*c
        const light=-nx*.44-ny*.56+nz*.43
        let tone=Math.floor(clamp(.22+light*(.72+shine*.27))*4.99)
        const pu=Math.round(u*rx),pv=Math.round(v*ry)
        const weave=(pu+pv)&3
        let pigment: RGBA | undefined
        if (d>.8 && light>.57 && metal) tone=Math.max(tone,3+Number(shine>.75))
        if (material==='mail') {
          const ring=(pu+2*(pv&1)+8)%4
          tone=Math.max(0,Math.min(4,tone+(ring===0 && (pv&1)===0 ? 1 : ring===2 ? -2 : -1)))
        } else if (material==='cloth' || material==='leather') {
          if (weave===0 && tone>1) tone--
          if (detail==='fold' && (au>.22 && au<.37 || au>.66 && au<.78)) tone=Math.max(0,tone-1)
        } else if (material==='stone' || material==='crystal' || material==='magic') {
          if (u+v*.53>.13 && u-v*.32<.48) tone=Math.max(1,tone-1)
          if (weave===1 && (material==='stone' || material==='magic') && d>.45) tone=Math.max(0,tone-1)
        }

        if (detail==='face' && !rear) {
          const eye = side<-.32 ? Math.abs(u+.1)>.25 && Math.abs(u+.1)<.64 : u>.16 && u<.74
          if (eye && Math.abs(v+.2)<.14) pigment=cavity
          if (v>.45 && v<.67 && u>.2 && u<.63) tone=Math.max(0,tone-1)
          if (v>-.27 && v<.22 && u>.46 && u<.71) tone=Math.min(4,tone+1)
        } else if (detail==='helm') {
          const face = u + side*.47
          const mask = armor.visorStyle
          const frontal = side<-.32
          const eyeCenter = frontal ? .42 : .48
          const eyeLine = v+.16-(mask==='split' ? (frontal ? Math.abs(face)*.13 : face*.16) : 0)
          const aperture = frontal ? Math.abs(face+.39) : face
          const isEye = frontal ? aperture>.15 && aperture<.66 : aperture>-.06 && aperture<.83
          if (!rear && isEye && Math.abs(eyeLine)<(mask==='mask' ? .18 : .12)) {
            pigment = cavity
            const peak = frontal ? aperture : face
            if (Math.abs(peak-eyeCenter)<.18 && armor.visorLight>.08) {
              pigment = palette.ember[2]
              if (armor.visorLight>1 && Math.abs(peak-eyeCenter)<.08) pigment=palette.trim[4]
            }
          }
          if (!rear && v>.16 && v<.64 && face>-.05 && face<.7) {
            if (mask==='grille' && (pu&1)===0 || mask==='split' && Math.abs(face-.25)<.09) pigment=cavity
            if (mask==='beak' && v<.37) tone=Math.min(4,tone+1)
            if (mask==='open') pigment=palette.face[Math.max(0,tone-1)]
            if (mask==='mask' && v>.39 && (pu&1)===0) tone=Math.max(0,tone-2)
          }
          if (v<-.37 && Math.abs(u-side*.19+.22)<.14) tone=Math.min(4,tone+1)
          if (rivetAt(pu,pv,Math.round(-rx*.6),0)) pigment=palette.trim[2]
        } else if (detail==='breast') {
          const ridge = u - side*.39
          const style = armor.chestStyle
          if (v>.55-Math.abs(ridge)*.23) tone=Math.max(0,tone-1)
          if (style==='fluted' || style==='forged') {
            if (Math.abs(ridge+.29)<.11 || style==='fluted' && Math.abs(ridge-.24)<.1) tone=Math.min(4,tone+1)
            if (Math.abs(v+.41-Math.abs(ridge)*.37)<.09) pigment=palette.trim[light>.42 ? 3 : 1]
          }
          if (style==='vestment' && Math.abs(ridge+.08)<.2) pigment=palette.trim[light>.38 ? 3 : 1]
          if (style==='brigandine' && Math.abs(pu+2*(pv&1))%5===1 && pv%4===0) pigment=palette.trim[2]
          if (style==='masonry' && (pv===1 || pu===-2 && pv<1 || pu===2 && pv>1)) tone=Math.max(0,tone-2)
          if (!rear && armor.ornament!=='none' && rivetAt(pu,pv,0,-1)) pigment=palette.trim[4]
        } else if (detail==='lame' || detail==='bracer' || detail==='feather') {
          if (v<-.42 && v>-.77 && au<.86) tone=Math.min(4,tone+1)
          if (detail==='bracer' && (Math.abs(u-.43)<.12 || Math.abs(u+.5)<.1) || detail==='feather' && Math.abs(v+u*.36)<.16) tone=Math.min(4,tone+1)
          if (detail==='lame' && rivetAt(pu,pv,Math.round(-rx*.56),0)) pigment=palette.trim[3]
        } else if (detail==='belt' && (pv===-1 || Math.abs(pu)===1 && pv===0)) pigment=palette.trim[3]
        if (detail==='scale' || material==='scale') {
          const tile=(pu+2*((pv>>1)&1)+64)%5
          if ((pv&1) && tile>1) tone=Math.max(0,tone-1)
          if (!(pv&1) && tile===1) tone=Math.min(4,tone+1)
        }
        if (metal && surface==='armor' && detail!=='helm') {
          const gouge = Math.abs(v-u*.56+.12+(u>.16 ? .22 : 0))
          if ((detail==='crack' || detail==='breast' && armor.chestStyle==='fractured') && gouge<.13 && au<.87) {
            pigment = armor.visorLight>.08 && (weave!==0 || armor.visorLight>1) ? palette.ember[1] : cavity
          } else if (armor.damage>.27 && au<armor.damage && Math.abs(v+u*.56+(i%3)*.33-.31)<.073 && (detail==='breast' || detail==='lame')) {
            pigment=palette.armor[0]
          } else if (armor.wear>.28 && weave===0 && d>.56 && d<.78 && ny<.11 && pu<-.2*rx) tone=Math.max(0,tone-1)
        }
        depths[index]=z
        colors[index]=pigment ?? palette[surface][tone]
      }
    }
    if (body) for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
      const i=y*w+x,color=colors[i]
      const overlap=(x>0 && depths[i-1]>depths[i]+4.8 || y>0 && depths[i-w]>depths[i]+4.8)
      if (color) p.plot(left+root+x,top+y,overlap ? seam : color,opacity)
      else if ((x>0 && colors[i-1]) || (x+1<w && colors[i+1]) || (y>0 && colors[i-w]) || (y+1<h && colors[i+w])) p.plot(left+root+x,top+y,outline,opacity)
    }
    for (const {grip,draw} of attachments) draw?.(body ? new class extends Painter {
      override add(x: number,y: number,color: RGB | RGBA,strength: number) { p.add(x,y,color,strength) }
      override plot(x: number,y: number,color: RGBA,alpha?: number) {
        const i=x-root-left,j=y-top
        if (i<0 || j<0 || i>=w || j>=h || depths[j*w+i]<=grip[2]+.82) p.plot(x,y,color,alpha)
      }
    }(p.raster,p.origin) : p)
  }
}
function rivetAt(u: number,v: number,x: number,y: number) { return u===x && v===y }

function helmet(r: KnightRaster, a: CharacterArmor, head: Vec3, turn: number, nod: number) {
  const n = a.body.head*Math.sqrt(a.body.height)
  const at = (point: Vec3) => add3(head,yaw([point[0]*n,point[1]*n,point[2]*n],turn-.35))
  const plate = (x: number,y: number,z: number,w: number,h: number,d: number,surface: Surface,shape: Shape, detail: Detail='none') =>
    r.volume(at([x,y,z]),w*n,h*n,d*n,nod,surface,shape,detail,turn)
  const bar = (a: Vec3,b: Vec3,w: number,s: Surface='trim') => r.bone(at(a),at(b),w*n,s,'bevel','none',.25)
  if (a.helmetVisible===false) {
    plate(0,0,0,3.35,4.3,3.5,'face','round','face')
    plate(-.8,-2,-.25,3,3,3.1,'leather','round')
    return
  }
  const face: Surface = a.helmet==='skull' ? 'bone' : 'armor'
  switch (a.helmet) {
    case 'hood':
    case 'veil':
      plate(-.7,-1.6,-.18,5.1,a.helmet==='veil'?7.2:5.8,4.8,'cloth','peak')
      plate(-1,2.2,0,4.5,2.3,4.4,'cloth','bevel','fold')
      plate(1,1,1.1,3.75,3.18,4.25,'armor','taper','helm')
      if (a.helmet==='veil') bar([-1,-5,2],[2,3,2],.54)
      break
    case 'executioner':
      plate(-.2,-.9,0,5.15,5.4,4.5,'armor','box','helm')
      plate(1.7,2.45,0,3.75,2.45,3.8,'armor','taper','helm')
      bar([-3,-5,1],[-3,3,1],.72)
      break
    case 'open':
    case 'skull':
      plate(-.85,-1.9,-.15,4.45,3.45,4.22,face,'round')
      plate(.3,1.35,.2,3.85,3.45,4.05,a.helmet==='skull'?'bone':'face','taper',a.helmet==='skull'?'helm':'face')
      bar([-2.9,-3,2],[-2.8,3,2],.8,a.helmet==='skull'?'bone':'trim')
      if (a.helmet==='skull') {
        bar([.2,3,2.5],[3.1,3.4,2.9],.65,'bone')
        bar([-2.5,-4,-1],[-4.3,-7,-1],.8,'bone')
      }
      break
    case 'dragon':
      plate(-.5,-.5,0,4.5,4.5,4.4,'armor','bevel','helm')
      plate(2.45,1.7,.35,3.6,2.9,3.6,'armor','taper','helm')
      bar([-2,-2,2],[-6,-6.8,1],1.22)
      bar([-1,-3,-1],[-4.8,-8,-2],.92)
      bar([.1,1.6,3],[3.8,2,2.1],.65)
      break
    default: {
      const pointed = a.helmet==='spire' || a.helmet==='gothic' || a.helmet==='bascinet'
      plate(-.6,-1.45,-.18,4.55,pointed?5.7:4.7,4.2,'armor',pointed?'peak':'bevel','helm')
      plate(1.25,1.65,.3,pointed?4:4.3,2.9,3.7,'armor','taper','helm')
      bar([-3,-2,2],[-3,2.3,2],.66)
    }
  }

  switch (a.helmet) {
    case 'crest':
      bar([-1,-4,-.7],[-4.8,-9,-.7],1.85,'fabric')
      bar([-4.4,-8.2,-.7],[-10,-6.6,-.7],1.55,'fabric')
      break
    case 'crown':
      bar([-3.8,-2.6,.6],[3.4,-2.8,.5],.8)
      for (const [x,z,h] of [[-3.6,1.8,-7.2],[.4,3.4,-8.8],[3.3,.4,a.wear>.5?-5.1:-7.9],[-1.3,-2.9,-7.15]]) bar([x,-3,z],[x*1.13,h,z],.79)
      break
    case 'horns':
    case 'antlers':
      for (const side of [-1,1]) {
        bar([-2,-2,side*3.4],[-5.1,-5.7,side*5.5],1.18,a.helmet==='horns'?'armor':'bone')
        bar([-5.1,-5.7,side*5.5],[-5.8,-9.6,side*6.7],.86)
        if (a.helmet==='antlers') bar([-4.9,-5.5,side*5.3],[-1.8,-9.5,side*7.4],.66,'bone')
      }
      break
    case 'halo':
      for (const [first,second] of [[[-5.8,-.4,-2],[-5.5,-5.3,-2]],[[-5.5,-5.3,-2],[-2.7,-8,-2]],[[-2.7,-8,-2],[2.5,-8.5,-2]],[[2.5,-8.5,-2],[5.1,-6,-2]],[[5.1,-6,-2],[6.3,-1,-2]]] as [Vec3,Vec3][]) bar(first,second,.75)
      break
    case 'spire':
      bar([-1,-3,0],[.4,-11.2,0],1.05)
      bar([.3,-8,0],[3.6,-6.8,0],.6)
      break
  }
}

function dress(r: KnightRaster, a: CharacterArmor, rig: ReturnType<typeof solveKnight>, pose: Pose, time: number) {
  const { pelvis,chest,neck,turn,hipTurn,roll } = rig
  const { height,thickness,pelvis:hip } = a.body
  const lean = plateAngle(chest,pelvis)
  const attach = (center: Vec3, offset: Vec3, angle = turn) => add3(center,yaw(offset,angle))
  const [wake,lift] = pose.cloth ?? [0,0]
  const drift = Math.sin(time*5)*.44 + wake
  const raised = Math.max(0,Math.abs(wake)*.28+lift)
  const cloth = (start: Vec3, length: number, width: number, sweep: number, depth: number, surface: Surface, tattered = false) => {
    let point = start
    for (let i=1;i<=3;i++) {
      const t=i/3
      const next = attach(start,[(sweep+drift)*t*t + Math.sin(roll)*length*t*.55,length*t-raised*t*t,depth*t])
      const taper = tattered ? 1.14-t*.49 : .94+t*.14
      r.bone(point,next,Math.max(.7,width*taper),surface,tattered&&i===3?'taper':'bevel','fold',i===3?.2:.8)
      point=next
    }
    if (tattered) {
      r.bone(attach(point,[1.6,-4,-1]),attach(point,[2.8,2,-1]),.93,surface,'taper','fold',.15)
      r.bone(attach(point,[-1.8,-3,.5]),attach(point,[-2.2,3,.8]),.75,surface,'taper','fold',.15)
    }
  }
  const capeGarment=a.garment==='cloak' || a.garment==='ragged' || a.garment==='split' || a.garment==='mantle' || a.garment==='none'
  if (capeGarment && a.cape>0 && a.capeVisible!==false) switch (a.garment) {
    case 'cloak':
    case 'ragged':
    case 'split':
      for (const side of [-1,1]) {
        const split = a.garment==='split'
        cloth(attach(rig.sockets.cape,[-.6,(1-side)*.3,side*3]),(side>0?30:34)*height*a.cape,
          (split?2.45:3.85)*thickness,split?-6+side*2:-8,side*1.1,'cloth',a.garment==='ragged')
      }
      break
    case 'mantle':
      cloth(attach(rig.sockets.cape,[-1,-1,0]),14*a.cape*height,4.35*thickness,-5,-2,'cloth',a.wear>.3)
      break
    case 'none':
      cloth(rig.sockets.cape,24*a.cape*height,3.9*thickness,-7,-2,'cloth')
      break
  }
  if (!capeGarment && a.capeVisible===true && a.cape>0) cloth(rig.sockets.cape,27*a.cape*height,4.2*thickness,-7,-2,'cloth')
  switch (a.garment) {
    case 'scarf':
      cloth(attach(neck,[-3,0,-1]),10*Math.max(.65,a.cape)*height,1.35,-8,-2,'cloth')
      cloth(attach(neck,[-3,1,1]),13*Math.max(.65,a.cape)*height,1.12,-6,-1,'cloth',true)
      break
    case 'robe':
      for (const side of [-1,1]) {
        cloth(attach(pelvis,[-2,-1,side*3],hipTurn),19*height,3.8*hip,-4+side,side*1.4,'cloth',a.wear>.4)
        cloth(attach(pelvis,[2.2,-1,side*2.7],hipTurn),14*height,2.1*hip,-1+side,side*1.6,'fabric')
      }
      break
    case 'tabard':
      cloth(attach(pelvis,[4,-1,1.8],hipTurn),14*height,2.8*hip,1,1,'fabric',a.wear>.48)
      break
  }
  if (a.equipment==='quiver') {
    const top=attach(chest,[-7.6,-9,-3.3]), bottom=attach(pelvis,[-7.5,2,-2.5])
    for (let i=0;i<3;i++) {
      const tip=attach(top,[i*1.35,-3-(i&1)*2,.1*i])
      r.bone(tip,attach(top,[i*1.2,5,0]),.65,'leather','bevel','none',.2)
      r.bone(tip,attach(tip,[.15,3,.2]),.8,'trim','taper','feather',0)
    }
    r.bone(top,bottom,2.3,'leather','bevel','bracer')
    r.bone(attach(top,[-2,1,1]),attach(top,[2,1,1]),.71,'trim')
  } else if (a.equipment==='scabbard') {
    const throat=attach(pelvis,[-2,-1,-5.7],hipTurn)
    const tip=attach(pelvis,[-11,14,-6.8],hipTurn)
    r.bone(throat,tip,1.37,'leather','bevel','bracer')
    r.bone(jointLine(throat,tip,.78),tip,1.35,'trim','taper','none',.28)
    r.volume(throat,1.9,1,1.25,lean+.31,'trim','bevel')
  }
}

function torso(r: KnightRaster, a: CharacterArmor, rig: ReturnType<typeof solveKnight>) {
  const { pelvis,chest,neck,turn,hipTurn } = rig
  const { pelvis:hip,shoulders,torso:torsoLength,height,thickness } = a.body
  const t = height*torsoLength
  const lean = plateAngle(chest,pelvis)
  const metal = a.chestStyle==='vestment' ? 'fabric' : 'armor'
  const center = jointLine(chest,pelvis,.37)
  const face = (point: Vec3, at=center, angle=turn) => add3(at,yaw(point,angle))
  const facing = Math.sin(turn)
  const depth = 4.65*thickness
  const width = (4.8 + Math.abs(facing)*2.1)*Math.sqrt(shoulders)*thickness*(a.chest ?? 1)
  r.bone(chest,pelvis,width*.69,a.chestStyle==='ribbed'?'bone':'mail','round')
  r.bone(chest,neck,2.46*thickness,'mail','round')
  r.volume(add3(neck,[0,.8,0]),3.55*thickness,1.45,3.2,lean,'fabric','bevel','fold',turn)
  r.volume(pelvis,5.3*hip,3.4*t,3.8*hip,lean*.42,'mail','bevel','none',hipTurn)

  if (a.chestStyle==='ribbed') {
    for (let i=0;i<4;i++) for (const side of [-1,1]) {
      r.volume(face([side*1.8,(i-1.6)*2,1.1]),width*(.72-i*.07),.86,depth*.81,lean+side*(.14+i*.05),'bone','taper','lame',turn)
    }
    r.volume(face([.5,-1,2]),1.8,5.1*t,depth*.48,lean,'trim','taper','breast',turn)
  } else if (a.chestStyle==='masonry') {
    r.volume(face([-.3,-1.7,-.2]),width,5.6*t,depth,lean,'armor','bevel','breast',turn)
    r.volume(face([.65,3,.9]),width*.88,2.25*t,depth*.97,lean,'armor','bevel','lame',turn)
    r.volume(face([-width*.47,-1.2,.7]),width*.36,4.4*t,depth,lean-.15,'armor','bevel','breast',turn)
  } else {
    r.volume(face([0,-1,0]),width,5.6*t,depth,lean,metal,a.chestStyle==='brigandine'?'round':'taper',
      a.chestStyle==='scales'?'scale':'breast',turn)
    for (let i=0;i<3;i++) {
      const surface: Surface = a.chestStyle==='vestment' ? 'fabric' : a.chestStyle==='brigandine' && i===1 ? 'leather' : 'armor'
      r.volume(face([.15,2.1+i*1.73,.65-i*.23]),width*(.83-i*.084),1.25*t,depth*.99,lean,surface,'bevel',
        a.chestStyle==='scales'?'scale':'lame',turn)
    }
  }
  const belt=face([.65,-1.1,1.15],pelvis,hipTurn)
  r.volume(belt,5.55*hip,1.13,4.2*hip,lean*.4,'leather','bevel','belt',hipTurn)
  const buckle=face([4.3*hip,-1.12,2],pelvis,hipTurn)
  r.volume(buckle,1.32,1.23,.9,lean*.4,'trim','bevel','belt',hipTurn)
  if (a.belt) r.volume(buckle,.72,.72,1.16,0,'buckle','box')
  for (const side of [-1,1]) {
    const tab=face([.3,2.5,side*4.1*hip],pelvis,hipTurn)
    r.volume(tab,2.58*hip,2.7*t,1.75*thickness,lean-side*.24,a.chestStyle==='vestment'?'cloth':'armor','taper','lame',hipTurn)
  }
  if (['brigandine','masonry','scales'].includes(a.chestStyle) || a.equipment==='quiver') {
    const top=face([1.3,-4.2,depth*.88])
    const bottom=face([-3.5,4.4,depth*.87])
    r.bone(top,bottom,.84,'leather','bevel','bracer')
    r.volume(jointLine(top,bottom,.65),.9,.85,.85,0,'trim','bevel','belt')
  }
  if (a.equipment==='pouches') for (const i of [-1,1]) {
    r.volume(face([-2.9+2.7*i,.73,3.7],pelvis,hipTurn),1.65,1.9,1.6,lean,'leather','bevel','belt')
  }
  if (a.equipment==='relic') {
    const reliquary=face([-2.4,2.9,4.2],pelvis,hipTurn)
    r.volume(reliquary,1.55,2.25,1.55,lean,'trim','peak','belt')
  }

  if (a.ornament==='none' || facing>.78) return
  const jewel = face([1.25,-2,depth*.93])
  const mark = (x: number,y: number) => add3(jewel,[x,y,.6])
  const engrave = (x: number,y: number,X: number,Y: number) => r.bone(mark(x,y),mark(X,Y),.58,'trim','bevel','none',.15)
  switch (a.ornament) {
    case 'sun':
    case 'star':
      r.volume(jewel,1.55,1.45,1.1,0,'trim','bevel')
      engrave(-2,0,2,0); engrave(0,-2.4,0,2.4)
      if (a.ornament==='sun') { engrave(-1.5,-1.5,1.5,1.5); engrave(-1.5,1.5,1.5,-1.5) }
      break
    case 'crescent': engrave(.75,-2.1,-.8,-1.4);engrave(-.8,-1.4,-1,1);engrave(-1,1,.75,2);break
    case 'reliquary': engrave(0,-2,0,2.2);engrave(-1.3,-.4,1.3,-.4);break
    case 'thorn': case 'fang': engrave(-1.65,-1,0,2);engrave(0,2,1.65,-1);break
    case 'rune': engrave(-1.1,-2,-1.1,2);engrave(-1.1,-2,1.4,-.8);engrave(1.4,-.8,-1.1,.4);break
    case 'rivet': r.volume(jewel,1.05,1.1,.95,0,'trim','bevel');break
  }
}

function limbs(r: KnightRaster, a: CharacterArmor, rig: ReturnType<typeof solveKnight>) {
  const { legs,arms,feet,hipTurn,turn,roll }=rig
  const b=a.body
  const width=b.thickness
  const armored = a.chestStyle!=='vestment' && a.material!=='leather'
  const legSurface: Surface = a.bootStyle==='wraps'?'leather':a.bootStyle==='bone'?'bone':'armor'
  for (const [i,leg] of legs.entries()) {
    const c=jointLine(leg.start,leg.joint,.47)
    const angle=plateAngle(leg.start,leg.joint)
    const shin=jointLine(leg.joint,leg.end,.53)
    const k=plateAngle(leg.joint,leg.end)
    r.bone(leg.start,leg.joint,2.5*width,a.chestStyle==='ribbed'?'bone':armored?'mail':'fabric','round')
    if (armored) r.volume(c,2.84*width,Math.max(2,Math.hypot(leg.joint[0]-leg.start[0],leg.joint[1]-leg.start[1])*.44),2.4*width,angle,legSurface,'taper','lame',hipTurn)
    r.bone(leg.joint,leg.end,1.8*width,'leather','round')
    r.volume(leg.joint,2.58*width,2.6*width,2.37*width,k,legSurface,a.bootStyle==='fluted'?'peak':'bevel','lame',hipTurn)
    r.volume(shin,2.1*width,Math.max(2,Math.hypot(leg.end[0]-leg.joint[0],leg.end[1]-leg.joint[1])*.46),1.92*width,k,legSurface,'taper','bracer',hipTurn)
    const bootWidth=3.62*b.feet*(a.boots ?? 1)*(1-.29*Math.abs(Math.sin(hipTurn)))
    const boot=feet[i]
    const airborne=clamp((feet[1-i][1]-boot[1])/8)
    const pitch=(boot[0]-leg.joint[0])*.028*airborne+roll
    r.volume(boot,bootWidth,1.42*Math.sqrt(b.feet),2.15*b.feet,pitch,legSurface,a.bootStyle==='claws'?'taper':'bevel','lame',hipTurn)
    r.volume(add3(boot,[0,.85,0]),bootWidth*.99,.59,1.8*b.feet,pitch,'leather','bevel')
  }

  for (const [i,arm] of arms.entries()) {
    const armAngle=plateAngle(arm.start,arm.joint)
    const handAngle=plateAngle(arm.joint,arm.end)
    const definition=a.shoulderStyle
    const asymmetry=definition==='asymmetric' ? i===0 ? 1.28 : .68 : 1
    const cap=(a.shoulder*width*asymmetry)*Math.sqrt(b.shoulders)
    const skin: Surface = a.gauntletStyle==='wraps'?'leather':a.gauntletStyle==='bone'?'bone':'armor'
    const flange: Surface = definition==='mantle' || definition==='bare' ? 'cloth' : 'armor'
    r.bone(arm.start,arm.joint,2.32*width,a.chestStyle==='ribbed'?'bone':armored?'mail':'fabric','round')
    if (definition!=='bare') {
      const peak=definition==='gothic'||definition==='claw'||definition==='crystal'
      const block=definition==='bulwark'||definition==='asymmetric'
      const feather=definition==='feathers'
      const capTop=add3(arm.start,[-(feather?1.8:.35)*cap,-(peak?1.8:1.04)*cap,0])
      r.volume(capTop,(block?4.7:feather?4.45:3.63)*cap,(peak?4.35:feather?2.5:3.2)*cap,
        3.25*cap,armAngle-(peak?.35:.18),flange,peak?'peak':block?'bevel':'taper',feather?'feather':'lame',turn)
      const lames=definition==='mantle'?1:feather||block?3:2
      for (let j=0;j<lames;j++) {
        const plate=jointLine(arm.start,arm.joint,.19+j*.18)
        r.volume(plate,cap*(3.28-j*.48),cap*(1.55-j*.18),cap*(2.95-j*.38),
          armAngle-.2-.11*j,flange,peak?'taper':'bevel',feather?'feather':'lame',turn)
      }
      if (definition==='claw' || definition==='crystal' || feather) {
        for (let j=0;j<(feather?3:2);j++) {
          const start=add3(capTop,[-j*.83,0,j*.63])
          r.bone(start,add3(start,[-(feather?5.3:2.9)*cap,(-3.9+j*1.05)*cap,0]),(1.23-j*.24)*cap,j===0?'trim':flange,'taper',feather?'feather':'crack',.19)
        }
      }
    }
    r.volume(arm.joint,2*width,2*width,1.8*width,armAngle,'mail','round')
    const cuff=jointLine(arm.joint,arm.end,.58)
    r.bone(jointLine(arm.joint,arm.end,.21),arm.end,2.02*width,skin,'bevel','bracer')
    if (a.gauntletStyle==='fluted' || a.gauntletStyle==='claws') r.volume(cuff,1.42*width,2.1*width,1.96*width,handAngle,skin,'peak','lame',turn)
    const hand=1.88*b.hands*(a.gauntlets ?? 1)
    r.volume(arm.end,hand,hand*.92,hand,handAngle,skin,a.gauntletStyle==='claws'?'peak':'bevel','bracer',turn)
    r.volume(add3(arm.end,[.72,-.38,1.05]),hand*.71,hand*.52,hand*.73,handAngle,skin,'round','lame',turn)
  }
}

export function renderKnight(p: Painter, pose: Pose, time: number, opacity: number, weapon?: (p: Painter) => void, offhand?: (p: Painter) => void, armor: CharacterArmor = getArmor(), body = true) {
  if (opacity<=0) return
  if (!body) { offhand?.(p);weapon?.(p);return }
  const rig=solveKnight(pose)
  const r=new KnightRaster()
  dress(r,armor,rig,pose,time)
  torso(r,armor,rig)
  limbs(r,armor,rig)
  helmet(r,armor,rig.head,rig.turn,rig.nod)
  r.render(p,rig.root,opacity,[{ grip:rig.sockets.shield,draw:offhand },{ grip:rig.sockets.weapon,draw:weapon }],armor,true)
  if (armor.ornament==='star' && armor.material==='magic' && armor.visorLight>.08) {
    for (const side of [-1,1]) {
      const x=rig.root+rig.head[0]+side*8, y=rig.head[1]-2+Math.sin(time*3+side)*2
      p.pixel(x,y,armor.visor,1)
      p.pixel(x,y+1,armor.trimRamp[2],1)
    }
  }
}
