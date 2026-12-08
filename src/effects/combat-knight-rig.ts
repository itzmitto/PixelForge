import { ink } from '../engine/painter.ts'
import type { Painter } from '../engine/painter.ts'
import type { Pose } from './combat-actor.ts'

type XY = readonly [number, number]
type Material = 'steel' | 'darksteel' | 'leather' | 'fabric' | 'gold' | 'helm' | 'chest' | 'boot'
type Part = { x: number; y: number; z: number; a: number; b: number; depth: number; angle: number; material: Material; squared: boolean }
const colors = {
  steel: ['#303745','#505d6b','#778e9c','#adbec5','#e2e8e4'],
  darksteel: ['#1e2630','#343f4e','#516572','#7d929e','#a6b8bf'],
  leather: ['#282229','#49363b','#71504a','#936b55','#ba9675'],
  fabric: ['#112b36','#19434c','#28636b','#3e8b8c','#76b9ad'],
  gold: ['#523922','#89613a','#be9253','#e6c77e','#fff0b0'],
  helm: ['#303745','#505d6b','#778e9c','#adbec5','#e2e8e4'],
  chest: ['#303745','#505d6b','#778e9c','#adbec5','#e2e8e4'],
  boot: ['#232a36','#394754','#576a79','#889ca6','#becbd0'],
} as const
const black = '#131923'
const visor = '#172831'
const sat=(v:number)=>Math.max(0,Math.min(1,v))
const mix=(a:number,b:number,u:number)=>a+(b-a)*u
const mid=(a:XY,b:XY,u:number):XY=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]

// Each armor piece is a rounded volume with its own local axes and front surface.
// A small depth buffer resolves overlaps before a single transparent pixel is emitted.
class KnightRaster {
  parts: Part[] = []
  volume(x:number,y:number,z:number,a:number,b:number,depth:number,angle:number,material:Material,squared=false){
    this.parts.push({x,y,z,a,b,depth,angle,material,squared})
  }
  bone(A:XY,B:XY,z:number,width:number,material:Material,extend=.8){
    const dx=B[0]-A[0],dy=B[1]-A[1]
    this.volume((A[0]+B[0])/2,(A[1]+B[1])/2,z,Math.max(1,Math.hypot(dx,dy)/2+extend),width,width*.82,Math.atan2(dy,dx),material,true)
  }
  render(p:Painter,root:number,opacity:number){
    if(!this.parts.length||opacity<=0)return
    const bounds=this.parts.map(q=>{const c=Math.cos(q.angle),s=Math.sin(q.angle);return [q.x-Math.abs(c)*q.a-Math.abs(s)*q.b,q.y-Math.abs(s)*q.a-Math.abs(c)*q.b,q.x+Math.abs(c)*q.a+Math.abs(s)*q.b,q.y+Math.abs(s)*q.a+Math.abs(c)*q.b]})
    const left=Math.floor(Math.min(...bounds.map(b=>b[0])))-2,top=Math.floor(Math.min(...bounds.map(b=>b[1])))-2
    const w=Math.ceil(Math.max(...bounds.map(b=>b[2])))-left+3,h=Math.ceil(Math.max(...bounds.map(b=>b[3])))-top+3
    const depths=new Float32Array(w*h);depths.fill(-Infinity)
    const pixels:Array<string|undefined>=new Array(w*h)
    for(let i=0;i<this.parts.length;i++){
      const q=this.parts[i],c=Math.cos(q.angle),s=Math.sin(q.angle),b=bounds[i]
      for(let y=Math.ceil(b[1]);y<=Math.floor(b[3]);y++)for(let x=Math.ceil(b[0]);x<=Math.floor(b[2]);x++){
        const dx=x-q.x,dy=y-q.y,u=(dx*c+dy*s)/q.a,v=(-dx*s+dy*c)/q.b
        const d=q.squared ? Math.abs(u)**4+Math.abs(v)**4 : u*u+v*v
        if(d>1)continue
        const nz=Math.sqrt(Math.max(0,1-d)),z=q.z+nz*q.depth,idx=(y-top)*w+x-left
        if(z<depths[idx])continue
        // The highlight is quantized to a few metal tones, not a smooth gradient.
        const nx=u*c-v*s,ny=u*s+v*c
        const light=sat(.30+(-nx*.35-ny*.48+nz*.54)*.82)
        let tone=Math.min(4,Math.floor(light*5))
        const mat=q.material
        let custom:string|undefined
        if(mat==='helm'){
          // Visor slit, cheek seam, brow ridge and a narrow bright reflection.
          if(dy>=-1.6&&dy<=.2&&dx>=-1&&dx<=6&&d<.94)custom=visor
          if(dy>=-1.3&&dy<-.2&&dx>=2&&dx<=4)custom='#86d6c9'
          if(dy>=1.8&&dy<=3&&dx>0&&d<.85)tone=Math.max(0,tone-1)
          if(dx<-2&&dy>0&&dy<3&&d<.82)custom='#455563'
          if(dy<-3&&dx>-4&&dx<2&&d<.87)tone=4
          if(dx>2&&dy>2.5&&d<.90&&Math.round(dy)%2===0)custom='#202b36'
        }else if(mat==='chest'){
          // Breastplate ridges and a small brass clasp; the lower edge is recessed.
          if(v>.45&&v<.62)tone=Math.max(0,tone-2)
          if(Math.abs(u)<.1&&Math.abs(v)<.62)tone=Math.max(3,tone)
          if(Math.abs(u-.27)<.12&&Math.abs(v+.17)<.16)custom='#d5ad66'
        }else if(mat==='steel'&&q.squared){
          if(Math.abs(u)>.71&&Math.abs(u)<.84&&Math.abs(v)<.88)tone=Math.max(0,tone-1)
          if(v<-.48&&v>-.70&&Math.abs(u)<.66)tone=Math.min(4,tone+1)
        }else if(mat==='fabric'){
          if(Math.sin(u*11+v*5)>.74)tone=Math.max(0,tone-1)
        }else if(mat==='boot'&&u>.3&&v<.05){tone=Math.min(4,tone+1)}
        depths[idx]=z;pixels[idx]=custom??colors[mat][tone]
      }
    }
    const ox=Math.round(root)
    // Exterior ink follows the actual silhouette, including gaps between limbs.
    const outline=ink(black)
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x
      if(!pixels[i]&&(pixels[i-1]||pixels[i+1]||pixels[i-w]||pixels[i+w]))p.plot(left+x+ox,top+y,outline,opacity)
    }
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=y*w+x,col=pixels[i];if(!col)continue
      // Darken the recessed side where a foreground plate occludes another.
      const lip=depths[i-1]>depths[i]+4||depths[i-w]>depths[i]+4
      p.plot(left+x+ox,top+y,ink(lip?'#283442':col),opacity)
    }
  }
}

/** A two-dimensional, pose-compatible knight rendered as depth-sorted armor volumes.
 * Joint endpoints remain authored by the attack timeline; magic and weapons stay attached.
 */
export function renderKnight(p:Painter,pose:Pose,time:number,opacity:number){
  if(opacity<=0)return
  const r=new KnightRaster(),[hx,hy]=pose.hip,[cx,cy]=pose.chest
  const lean=cx-hx,tilt=Math.atan2(cy-hy,cx-hx)+Math.PI/2
  const angle=tilt
  const backHip:XY=[hx-3,hy],frontHip:XY=[hx+3,hy]
  const backKnee:XY=[(hx+pose.backFoot[0])/2-3,(hy+pose.backFoot[1])/2]
  const frontKnee:XY=[(hx+pose.frontFoot[0])/2+4,(hy+pose.frontFoot[1])/2]
  const farShoulder:XY=[cx-4,cy-1],nearShoulder:XY=[cx+3,cy]
  const farElbow:XY=mid(farShoulder,pose.rear,.55)
  // Layered scarf and cape panels. They follow the hips and trail the chest.
  const flutter=Math.sin(time*7)*1.5,tip:XY=[-13-lean*.55,-9+flutter]
  r.bone([cx-5,cy-3],[hx-8,hy+3],-8,4,'fabric',1.8)
  r.bone([hx-7,hy],tip,-8,3.8,'fabric',1.2)
  r.bone([cx-5,cy],[tip[0]-2,tip[1]-2],-9,3.7,'fabric',1)
  // Dark rear limbs and separate armor joints.
  r.bone(backHip,backKnee,-3.7,2.7,'darksteel')
  r.volume(...backKnee,-3.3,2.6,2.6,2,0,'darksteel')
  r.bone(backKnee,pose.backFoot,-3,2.1,'darksteel')
  r.volume(pose.backFoot[0]+1,pose.backFoot[1]-.5,-2.5,3.7,1.3,2,0,'boot',true)
  r.bone(farShoulder,farElbow,-3.2,2.6,'darksteel')
  r.bone(farElbow,pose.rear,-2.8,2,'darksteel')
  r.volume(...pose.rear,-2.5,1.7,1.7,1.5,0,'leather')
  // Torso, fauld, chest and neck use distinct volumes, not a single flat polygon.
  r.volume(hx,hy-2,0,5.6,3.8,3.5,angle,'darksteel',true)
  r.bone([cx,cy-1],[hx,hy-3],.3,4.7,'darksteel',1)
  r.volume(cx,cy-1,.8,6.6,5.9,4.9,angle,'chest',true)
  r.volume(hx,hy-1,2.8,5.5,1.4,2.4,angle,'leather',true)
  r.volume(hx+1,hy-1,5,1.6,1.3,1,angle,'gold',true)
  r.volume(cx-1,cy-6,1,4,1.9,3,angle,'fabric',true)
  // Near leg, knee guard, articulated shin and toe.
  r.bone(frontHip,frontKnee,3,2.8,'steel')
  r.volume(...frontKnee,4,2.8,2.5,2.5,0,'steel',true)
  r.bone(frontKnee,pose.frontFoot,3.4,2.2,'steel')
  r.volume(pose.frontFoot[0]+1.2,pose.frontFoot[1]-.6,4,3.7,1.4,2.1,0,'boot',true)
  // Helmet: rounded crown, separate dark neck guard, visor and cheek plate.
  r.volume(cx,cy-9,1.4,4.6,3.0,3.3,angle,'darksteel',true)
  r.volume(cx+.3,cy-13.1,2,6.4,5.6,4.8,angle*.35,'helm',true)
  r.volume(cx-3.6,cy-16,3,2.1,2.5,2,angle*.35,'steel')
  // Near shoulder, upper arm, elbow cop, gauntlet. The hand is exactly the original anchor.
  r.bone(nearShoulder,pose.elbow,4.1,2.65,'steel')
  r.volume(nearShoulder[0]+.5,nearShoulder[1]-.9,5.1,3.8,3.2,3.5,angle,'steel',true)
  r.volume(...pose.elbow,4.8,2.6,2.4,2.3,0,'darksteel')
  r.bone(pose.elbow,pose.hand,5.1,2.15,'steel')
  const cuff=mid(pose.elbow,pose.hand,.75)
  r.volume(...cuff,5.6,1.7,2.25,1.8,Math.atan2(pose.hand[1]-pose.elbow[1],pose.hand[0]-pose.elbow[0]),'darksteel',true)
  r.volume(...pose.hand,6.2,1.8,1.7,1.6,0,'steel',true)
  r.render(p,pose.root,opacity)
}
