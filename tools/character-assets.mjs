import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { characterAttack, characterIds, characterPreviews, knights, legacyCharacterIds } from '../src/characters/knights.ts'
import { animations } from '../src/characters/animations/catalog.ts'
import { animationEffect } from '../src/effects/repertoire/effect.ts'
import { standardCombat } from '../src/engine/combat/settings.ts'
import { createAtlas, spriteSheetLayout, standardExport } from '../src/engine/export/atlas.ts'
import { arsenal } from '../src/weapons/catalog.ts'
import { encodePNG } from './lib/png.mjs'
import { root } from './lib/catalog.mjs'

const modes = ['idle','walking','combatIdle','sword','staff','damage']
const ids = process.argv.slice(2)
assert.ok(ids.every(id => Object.hasOwn(knights,id)), 'Unknown character ID')
const roster = ids.length ? ids : characterIds
const previewFrames = { idle:14,walking:13,running:12,combatIdle:14,sword:16,staff:16,damage:14,death:17,equipment:1 }

function atlasFor(id, mode, preview) {
  const personal = knights[id][3]
  const legacyProduction=!preview && legacyCharacterIds.includes(id)
  const attack = mode==='sword' ? characterAttack(arsenal[personal].grip) : mode
  const clip = mode==='equipment' ? 'combatIdle' : attack
  const set = !legacyProduction && ['equipment','combatIdle','sword','staff'].includes(mode) ? 'equipped' : 'character'
  const weapon = mode==='staff' ? arsenal[personal].grip==='cast' ? personal : knights[id][1]==='Necromancers' ? 'necrostaff' : 'firestaff'
    : mode==='sword' && arsenal[personal].grip==='cast' ? 'longsword' : personal
  return createAtlas(animationEffect(clip),{ combat:{ ...standardCombat,knight:id,weapon,
    actorX:38,stageWidth:128,stageHeight:120,poseRate:30,smooth:true,ground:false,showTarget:false,
  } },{ ...standardExport,set,width:preview ? 104 : 128,height:preview ? 98 : 120,
    count:preview ? previewFrames[mode] : 60,fps:preview ? 12 : 30,columns:8,timing:legacyProduction ? 'native' : 'frames' })
}

let pairs = 0
function write(directory,name,width,height,pixels,metadata) {
  const output = join(root,'public',directory)
  mkdirSync(output,{ recursive:true })
  metadata.meta.image=name+'.png'
  writeFileSync(join(output,name+'.png'),encodePNG(width,height,pixels))
  writeFileSync(join(output,name+'.json'),JSON.stringify(metadata))
  pairs++
}
function blit(source,destination,rect,width) {
  for (let y=0;y<rect.h;y++) {
    destination.set(source.subarray(y*rect.w*4,(y+1)*rect.w*4),((y+rect.y)*width+rect.x)*4)
  }
}
function sample(atlas,writeFrame) {
  const first = atlas.render(0).slice()
  let changed = false
  for (let i=0;i<atlas.count;i++) {
    const frame = atlas.render(i)
    assert.ok(frame.some((value,j) => j%4===3 && value>0), `Empty frame ${atlas.name} ${i}`)
    changed ||= frame.some((value,j) => value!==first[j])
    writeFrame(frame,i)
  }
  assert.ok(atlas.count===1 || changed, `Static animation ${atlas.name}`)
  assert.deepEqual(atlas.render(0),first,`Nondeterministic frame ${atlas.name}`)
}

for (const id of roster) {
  const legacy = legacyCharacterIds.includes(id)
  const directory = 'sprites/characters'
  const productionModes=id==='iron' ? Object.keys(animations) : legacy ? ['idle'] : modes
  for (const mode of productionModes) {
    const atlas=atlasFor(id,mode,false)
    const { width,height }=atlas.layout
    const pixels=new Uint8ClampedArray(width*height*4)
    sample(atlas,(frame,i) => blit(frame,pixels,atlas.metadata.frames[i].frame,width))
    write(legacy ? directory : directory+'/'+id,legacy ? id+'-'+mode.toLowerCase() : mode,width,height,pixels,atlas.metadata)
  }
  const clips = {}
  const frames = []
  const [w,h] = atlasFor(id,'idle',true).size
  const columns = 10
  const { width,height } = spriteSheetLayout(Object.values(previewFrames).reduce((a,b) => a+b,0),w,h,columns)
  const pixels=new Uint8ClampedArray(width*height*4)
  for (const mode of Object.keys(characterPreviews)) {
    const atlas=atlasFor(id,mode,true)
    const first=frames.length
    sample(atlas,(frame,i) => {
      const index=frames.length
      const rect={ x:index%columns*w,y:Math.floor(index/columns)*h,w,h }
      frames.push({ ...atlas.metadata.frames[i],frame:rect })
      blit(frame,pixels,rect,width)
    })
    clips[mode]={ first,count:atlas.count,poster:mode==='equipment' ? 0 : Math.min(atlas.count-1,Math.floor(atlas.count*.30)) }
  }
  write('previews/characters',id,width,height,pixels,{ frames,meta:{ app:'PixelForge',format:'RGBA8888',size:{w:width,h:height},fps:12,clips } })
}
console.log(`Generated ${pairs} PNG and JSON pairs for ${roster.length} characters.`)
