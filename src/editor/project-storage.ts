import { findEntry } from '../effects/library.ts'
import { animations } from '../characters/animations/catalog.ts'
import { armorChoices, bodyKeys } from '../characters/armor.ts'
import { characterViews, knights } from '../characters/knights.ts'
import { targets } from '../characters/targets.ts'
import { arsenal } from '../weapons/catalog.ts'
import { weaponTuning } from '../weapons/geometry.ts'
import { statusPalette } from '../engine/combat/palettes.ts'
import { standardCombat,targetTuning } from '../engine/combat/settings.ts'
import { poseRates,sceneLayers } from '../engine/combat/timeline.ts'
import { exportModes,renderSets } from '../engine/export/options.ts'
import { curves,endOf,maxClips,maxProjectFrames,particleKinds,projectKinds,propertiesFor,propertyLimits,tracks } from './project-model.ts'
import type { Project, Track, Property } from './project-model.ts'

const hex = (value: unknown) => typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)
const number = (value: unknown, min: number, max: number, integer = false) => typeof value==='number' && Number.isFinite(value) && value>=min && value<=max && (!integer || Number.isInteger(value))
const text = (value: unknown, limit: number) => typeof value==='string' && value.length>0 && value.length<=limit
const id = (value: unknown) => typeof value==='string' && /^[a-z\d][a-z\d-]{0,79}$/i.test(value)
const flag = (value: unknown) => typeof value==='boolean'
const oneOf = (value: unknown, values: readonly unknown[]) => values.includes(value)
const owns = (value: unknown, object: object) => typeof value==='string' && Object.hasOwn(object,value)
const array = (value: unknown, cap: number) => Array.isArray(value) && value.length<=cap
const object = (value: unknown): value is Record<string,unknown> => !!value && typeof value==='object' && !Array.isArray(value)
const unique = (values: { id:unknown }[]) => new Set(values.map(value => value.id)).size===values.length
const boolKeys = ['showActor','showTarget','ground','smooth','health','damage','shield']
const numeric = {
  distance:[-100,120],knockback:[0,3],hitStop:[0,3],attackRate:[.25,4],intensity:[0,4],lifetime:[.1,4],scale:[.1,4],lighting:[0,4],
  seed:[0,4294967295],actorX:[-48,48],actorY:[-48,32],targetY:[-48,32],groundY:[-28,28],stageWidth:[128,512],stageHeight:[96,320],
  cameraX:[-128,128],cameraY:[-96,96],cameraZoom:[.25,3],gravity:[0,3],drag:[0,3],wind:[-100,100],turbulence:[0,3],
  projectileSpeed:[.55,2.4],particleSize:[.25,3],spread:[0,4],velocity:[0,4],cueCount:[.25,3],shake:[0,4],power:[0,4],shockwave:[0,3],radius:[.25,3],
} as const
const armorRequired = ['name','metal','cloth','visor','helmet','shoulder','cape']
const armorNumeric = ['shoulder','cape','chest','gauntlets','boots','visorLight']

function combat(value: unknown,partial: boolean) {
  if (!object(value)) return false
  if (!partial && !Object.keys(standardCombat).every(key => key==='seed' || Object.hasOwn(value,key))) return false
  return Object.entries(value).every(([key,v]) => {
    if (v===undefined) return partial || key==='seed' || !Object.hasOwn(standardCombat,key)
    if (boolKeys.includes(key)) return flag(v)
    if (owns(key,numeric)) { const [min,max] = numeric[key as keyof typeof numeric];return number(v,min,max,['seed','stageWidth','stageHeight','groundY'].includes(key)) }
    if (key==='knight' || key==='targetCharacter') return owns(v,knights)
    if (key==='target') return owns(v,targets)
    if (key==='weapon') return v==='auto' || v==='none' || owns(v,arsenal)
    if (key==='animation') return v==='action' || owns(v,animations)
    if (key==='element') return v==='original' || owns(v,statusPalette)
    if (key==='view') return oneOf(v,characterViews)
    if (key==='facing') return oneOf(v,['left','right'])
    if (key==='poseRate') return oneOf(v,poseRates)
    if (key==='layers') return Array.isArray(v) && v.length<=sceneLayers.length && v.every(layer => oneOf(layer,sceneLayers))
    if (key==='gear') return object(v) && Object.entries(v).every(([k,s]) => {
      if (owns(k,weaponTuning)) return number(s,k==='curvature' ? -18 : ['emissive','trailLife','trailWidth'].includes(k) ? 0 : .25,k==='curvature' ? 18 : 3)
      if (['metal','gripColor','gem','outline','highlight','trailColor'].includes(k)) return hex(s)
      if (k==='enchant') return oneOf(s,['none','fire','ice','lightning','shadow','arcane','holy','poison','earth'])
      if (k==='profile') return oneOf(s,['original','pointed','broad'])
      if (k==='guardStyle') return oneOf(s,['original','swept','straight'])
      return k==='pommel' && oneOf(s,['original','knob','spike'])
    })
    if (key==='armor') return object(v) && armorRequired.every(k => Object.hasOwn(v,k)) && Object.entries(v).every(([k,s]) => {
      if (k==='metal' || k==='cloth') return Array.isArray(s) && s.length===5 && s.every(hex)
      if (['visor','belt','trim','fabric','leather'].includes(k)) return hex(s)
      if (k==='name') return text(s,120)
      if (owns(k,armorChoices)) return oneOf(s,armorChoices[k as keyof typeof armorChoices])
      if (k==='helmetVisible' || k==='capeVisible') return flag(s)
      if (k==='body') return object(s) && Object.entries(s).every(([key,v]) => oneOf(key,bodyKeys) && number(v,.55,key==='mass' ? 2 : 1.6))
      if (['roughness','wear','damage'].includes(k)) return number(s,0,1)
      return armorNumeric.includes(k) && number(s,0,3)
    })
    if (key==='targetTuning') return object(v) && Object.entries(v).every(([k,s]) => {
      if (k==='stance') return oneOf(s,['idle','blocking'])
      if (k==='facing') return oneOf(s,['left','right'])
      if (!owns(k,targetTuning)) return false
      if (k==='health') return number(s,1,10000,true)
      if (k==='resistance' || k==='elemental') return number(s,0,1)
      return number(s,k==='burn' || k==='freeze' ? 0 : .1,4)
    })
    return false
  })
}

function exportSettings(v: unknown) {
  if (!object(v)) return false
  return owns(v.mode,exportModes) && owns(v.set,renderSets) && oneOf(v.timing,['frames','native','custom']) &&
    (v.loopMode===undefined || oneOf(v.loopMode,['source','one-shot','loop','ping-pong'])) && (v.background===null || hex(v.background)) && flag(v.separated) &&
    number(v.count,1,12000,true) && number(v.fps,1,120,true) && number(v.seconds,.05,3600) && number(v.columns,1,240,true) &&
    number(v.padding,0,64,true) && number(v.scale,1,6,true) && [v.width,v.height].every(n => n===0 || number(n,8,1024,true))
}

export function validateProject(value: unknown): Project {
  const invalid = () => { throw new Error('Unsupported or invalid PixelForge project.') }
  if (!object(value) || value.version!==1 || !id(value.id) || !text(value.name,120) || !oneOf(value.kind,projectKinds) ||
    !number(value.updated,0,Number.MAX_SAFE_INTEGER) || !flag(value.favorite) || !flag(value.loop) ||
    !(value.background===null || hex(value.background)) || !combat(value.combat,false) || !exportSettings(value.export) ||
    !array(value.clips,maxClips) || !Array.isArray(value.clips) || !array(value.tracks,Object.keys(tracks).length) || !Array.isArray(value.tracks)) return invalid()
  if (value.palette!==undefined && (!Array.isArray(value.palette) || value.palette.length!==6 || !value.palette.every(hex))) return invalid()
  if (value.tracks.length!==Object.keys(tracks).length || !value.tracks.every(track => object(track) && owns(track.id,tracks) && [track.visible,track.enabled,track.collapsed].every(flag)) || !unique(value.tracks)) return invalid()
  for (const clip of value.clips) {
    if (!object(clip) || !id(clip.id) || !text(clip.name,120) || !owns(clip.track,tracks) || typeof clip.effect!=='string' || !findEntry(clip.effect) ||
      !number(clip.start,0,maxProjectFrames-1,true) || !number(clip.delay,0,maxProjectFrames-1,true) || !number(clip.duration,1,maxProjectFrames,true) ||
      !number(clip.speed,.05,8) || !number(clip.transition,0,300,true) || !number(clip.distance,-160,160) || !flag(clip.enabled) || !flag(clip.repeat) ||
      !combat(clip.combat,true) || !oneOf(clip.particle,particleKinds) || !array(clip.keys,256) || !Array.isArray(clip.keys)) return invalid()
    if (endOf(clip as unknown as Project['clips'][number])>maxProjectFrames) return invalid()
    for (const key of clip.keys) {
      if (!object(key) || !id(key.id) || !propertiesFor(clip.track as Track).includes(key.property as Property) || !oneOf(key.curve,curves) || !number(key.frame,0,Number(clip.duration)-1,true)) return invalid()
      if (key.property==='color') { if (!hex(key.value)) return invalid() }
      else {
        const [,min,max] = propertyLimits(key.property as Exclude<Property,'color'>)
        if (!number(key.value,min,max)) return invalid()
      }
    }
    if (!unique(clip.keys)) return invalid()
  }
  if (!unique(value.clips) || !(value.range===null || Array.isArray(value.range) && value.range.length===2 &&
    number(value.range[0],0,maxProjectFrames-1,true) && number(value.range[1],value.range[0],maxProjectFrames-1,true))) return invalid()
  return value as unknown as Project
}

let opening: Promise<IDBDatabase> | undefined
function database() {
  return opening ??= new Promise<IDBDatabase>((resolve,reject) => {
    const request = indexedDB.open('pixelforge-projects',1)
    request.onupgradeneeded = () => request.result.createObjectStore('projects')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch(error => { opening = undefined;throw error })
}

async function transaction<T>(mode: IDBTransactionMode,run: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await database()
  return new Promise<T>((resolve,reject) => {
    const tx = db.transaction('projects',mode)
    const request = run(tx.objectStore('projects'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error ?? request.error ?? new Error('Project storage was interrupted.'))
    tx.onerror = () => reject(tx.error ?? request.error)
  })
}
export const saveProject = (project: Project) => transaction('readwrite',store => store.put(project,project.id))
export const deleteProject = (id: string) => transaction('readwrite',store => store.delete(id))
export const listProjects = async () => {
  const entries = await transaction('readonly',store => store.getAll())
  return entries.flatMap(entry => { try { return [validateProject(entry)] } catch { return [] } })
}
export async function importProject(file: File) {
  if (file.size>8*1024*1024) throw new Error('Project files must be smaller than 8 MB.')
  const project = validateProject(JSON.parse(await file.text()))
  return { ...project,id:crypto.randomUUID(),updated:Date.now() }
}
export function downloadProject(project: Project) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{ type:'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = (project.name.replace(/[^\w-]+/g,'-') || 'pixelforge')+'.pixelforge.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url),2000)
}
