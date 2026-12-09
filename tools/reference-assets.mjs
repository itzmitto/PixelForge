import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { effects } from '../src/effects/catalog.ts'
import { createAtlas, standardExport } from '../src/engine/export/atlas.ts'
import { encodePNG } from './lib/png.mjs'
import { root } from './lib/catalog.mjs'

const coverage=JSON.parse(readFileSync(join(root,'src/effects/reference/coverage.json'),'utf8'))
const byId=new Map(effects.map(effect=>[effect.id,effect]))
const args=new Set(process.argv.slice(2))
const selected=new Set([...args].filter(arg=>arg.startsWith('--id=')).map(arg=>arg.slice(5)))
for(const id of selected)assert.ok(byId.has(id),`Unknown effect: ${id}`)
const wanted=id=>!selected.size||selected.has(id)
const upstream = [...args].find(arg=>arg.startsWith('--upstream='))?.slice(11)
const allowed=['--previews','--production','--refresh','--check']
assert.ok([...args].every(flag=>allowed.includes(flag)||flag.startsWith('--id=')||flag.startsWith('--upstream=')),`Flags: ${allowed.join(', ')}`)
const check=args.has('--check')
const previews=args.has('--previews')||!args.has('--production')&&!check
const production=args.has('--production')||!args.has('--previews')&&!check
const refresh=args.has('--refresh')
const previewDir=join(root,'public/previews')
const productionDir=join(root,'public/sprites/reference')
const available=(folder,id)=>existsSync(join(folder,id+'.png'))&&existsSync(join(folder,id+'.json'))
const existing=id=>['spells','combat','reference'].some(folder=>available(join(root,'public/sprites',folder),id))
assert.equal(Object.keys(coverage.effects).length,coverage.referenceCount)
if(upstream){
  const tree=join(resolve(upstream),'src/fx')
  const found=[]
  for(const category of readdirSync(tree,{withFileTypes:true}).filter(entry=>entry.isDirectory())){
    for(const file of readdirSync(join(tree,category.name)).filter(file=>file.endsWith('.js')&&!file.startsWith('_'))){
      const upstreamEffect=await import(pathToFileURL(join(tree,category.name,file)))
      if(!upstreamEffect.meta)continue
      const key=`${category.name}/${file.slice(0,-3)}`
      const local=coverage.effects[key]
      assert.ok(local,`Unmapped upstream effect ${key}`)
      assert.equal(local.loop,!!upstreamEffect.meta.loop,`Changed upstream lifecycle for ${key}`)
      assert.equal(local.acting,!!upstreamEffect.act,`Changed upstream acting for ${key}`)
      found.push(key)
    }
  }
  assert.deepEqual(found.sort(),Object.keys(coverage.effects).sort(),'Reference source catalog changed')
}
for(const [key,value] of Object.entries(coverage.effects)) {
  const effect=byId.get(value.effect)
  assert.ok(effect,`Missing registered concept for ${key}`)
  assert.equal(effect.loop,value.loop,`Lifecycle mismatch for ${key}`)
  if(value.acting)assert.ok(effect.characters,`Missing character layer for ${key}`)
  assert.ok(value.behavior,`Missing behavior note for ${key}`)
  if(check)assert.ok(existing(value.effect),`Missing production atlas for ${value.effect}`)
}

function productionAtlas(effect) {
  const view={characters:!!effect.characters}
  const fps=30
  const atlas=createAtlas(effect,view,{...standardExport,timing:'native',fps,mode:'pair',columns:8})
  const width=atlas.layout.width,height=atlas.layout.height
  const sheet=new Uint8ClampedArray(width*height*4)
  let painted=false
  for(let i=0;i<atlas.count;i++){
    const cell=atlas.render(i)
    painted||=cell.some((value,j)=>(j&3)===3&&value>0)
    const frame=atlas.metadata.frames[i].frame
    for(let y=0;y<frame.h;y++)sheet.set(cell.subarray(y*frame.w*4,(y+1)*frame.w*4),((y+frame.y)*width+frame.x)*4)
  }
  assert.ok(painted,`Empty atlas for ${effect.id}`)
  assert.equal(atlas.metadata.frames.reduce((sum,frame)=>sum+frame.duration,0),Math.round(atlas.metadata.meta.pixelforge.duration*1000))
  atlas.metadata.meta.pixelforge.displayName=effect.name
  save(productionDir,effect.id,width,height,sheet,atlas.metadata)
}

function previewAtlas(effect) {
  const view={characters:effect.category==='Moves'||!!effect.characters&&(
    ['Spawn & Death','Status'].includes(effect.category)||effect.id.startsWith('blink-') || effect.id==='freeze'
  )}
  const fps=effect.frames/(effect.fps ?? 30)>6?12:24
  const atlas=createAtlas(effect,view,{...standardExport,timing:'native',fps,mode:'pair',columns:10})
  const [sw,sh]=atlas.size
  const scale=Math.min(1,(atlas.count>100?76:99)/sw,(atlas.count>100?52:68)/sh)
  const w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale))
  const width=w*atlas.layout.columns,height=h*Math.ceil(atlas.count/atlas.layout.columns)
  const sheet=new Uint8ClampedArray(width*height*4)
  const sx=Int32Array.from({length:w},(_,x)=>Math.min(sw-1,Math.floor((x+.5)/scale))*4)
  const sy=Int32Array.from({length:h},(_,y)=>Math.min(sh-1,Math.floor((y+.5)/scale))*sw*4)
  let fallback=0
  let best=-1
  const intended=effect.poster/effect.frames*atlas.count
  const frames=atlas.metadata.frames.map(({duration},i)=>{
    const x=i%atlas.layout.columns*w,y=Math.floor(i/atlas.layout.columns)*h
    const cell=atlas.render(i)
    let visible=0
    for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
      const src=sy[dy]+sx[dx],dest=((y+dy)*width+x+dx)*4
      sheet[dest]=cell[src];sheet[dest+1]=cell[src+1];sheet[dest+2]=cell[src+2];sheet[dest+3]=cell[src+3]
      visible+=Number(cell[src+3]>16)
    }
    const score=visible>8 ? atlas.count-Math.abs(i-intended) : visible*.01
    if(score>best){best=score;fallback=i}
    return {duration,frame:{x,y,w,h}}
  })
  assert.ok(best>0,`Empty preview for ${effect.id}`)
  save(previewDir,effect.id,width,height,sheet,{frames,meta:{image:effect.id+'.png',poster:fallback,loop:effect.loop}})
}

function save(folder,id,width,height,bytes,metadata){
  mkdirSync(folder,{recursive:true})
  writeFileSync(join(folder,id+'.png'),encodePNG(width,height,bytes))
  writeFileSync(join(folder,id+'.json'),JSON.stringify(metadata))
}

let generated=0,lightweight=0
if(production)for(const id of new Set(Object.values(coverage.effects).map(value=>value.effect))){
  if(wanted(id)&&(!existing(id)||refresh)){
    productionAtlas(byId.get(id))
    generated++
  }
}
if(previews)for(const effect of effects){
  if(wanted(effect.id)&&(!available(previewDir,effect.id)||refresh)){
    previewAtlas(effect)
    lightweight++
  }
}
console.log(`${coverage.referenceCount} reconciled concepts · ${effects.length} registered effects · ${generated} production pairs · ${lightweight} preview pairs`)
