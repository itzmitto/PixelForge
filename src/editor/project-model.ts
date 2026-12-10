import type { CharacterPreview, KnightId } from '../characters/knights.ts'
import { findEntry,library } from '../effects/library.ts'
import { appearanceParameters, identityAppearance } from '../engine/appearance.ts'
import type { Appearance, AppearanceKey } from '../engine/appearance.ts'
import { standardCombat } from '../engine/combat/settings.ts'
import type { CombatSettings } from '../engine/combat/settings.ts'
import { standardExport } from '../engine/export/options.ts'
import type { AtlasOptions } from '../engine/export/options.ts'
import type { Palette } from '../engine/pixels.ts'

export const projectFPS = 30
export const projectKinds = ['scene','spell','combo','weapon','knight','target','palette','timeline','export'] as const
export type ProjectKind = typeof projectKinds[number]
export const tracks = {
  action:'Combat actions', character:'Character', movement:'Character movement', weapon:'Weapon', trail:'Weapon trail',
  spell:'Spells', status:'Status effects', projectile:'Projectiles', particle:'Particles', impact:'Impact events', target:'Target reactions',
  ground:'Ground effects', light:'Lighting', camera:'Camera', shake:'Screen shake', marker:'Event markers',
} as const
export type Track = keyof typeof tracks
export const sourceTracks = ['action','character','weapon','trail','spell','status','projectile','impact','target','ground'] as const satisfies readonly Track[]
export const particleKinds = ['magic','ember','smoke','ice','arc','rune','debris','spark','flame','dust','cloud','leaf'] as const
export const curves = ['constant','linear','ease in','ease out','ease in-out','stepped'] as const
type Curve = typeof curves[number]
export type Property = AppearanceKey | 'color' | 'particles' | 'trail'
export type Keyframe = { id:string; frame:number; curve:Curve } & ({ property:'color'; value:string } | { property:Exclude<Property,'color'>; value:number })
export interface Clip {
  id: string
  name: string
  track: Track
  effect: string
  start: number
  delay: number
  duration: number
  speed: number
  transition: number
  distance: number
  enabled: boolean
  repeat: boolean
  combat: Partial<CombatSettings>
  particle: typeof particleKinds[number]
  keys: Keyframe[]
}
export interface TrackSettings { id:Track; visible:boolean; enabled:boolean; collapsed:boolean }
export interface CharacterSelection { id:KnightId; mode:CharacterPreview; facing:'left' | 'right' }
export interface StudioDraft {
  effect: string
  combat?: CombatSettings
  palette?: Palette
  appearance?: Appearance
  characters?: boolean
  seed?: number
  speed?: number
  loop?: boolean
}

export interface Project {
  version: 1
  id: string
  name: string
  kind: ProjectKind
  updated: number
  favorite: boolean
  clips: Clip[]
  tracks: TrackSettings[]
  combat: CombatSettings
  palette?: Palette
  export: AtlasOptions
  background: string | null
  loop: boolean
  range: [number,number] | null
}

export const maxProjectFrames = 108000
export const maxClips = 2048
export const startOf = (clip: Clip) => clip.start+clip.delay
export const endOf = (clip: Clip) => startOf(clip)+clip.duration
export const lengthOf = (project: Project) => project.clips.reduce((end,clip) => Math.max(end,endOf(clip)),1)
export const usesSource = (track: Track) => sourceTracks.some(id => id===track)

const combatTracks = new Set<Track>(['action','character','weapon','trail','target'])
export function matchesSource(track: Track,entry: NonNullable<ReturnType<typeof findEntry>>) {
  if (combatTracks.has(track)) return entry.target
  if (track==='projectile') return entry.category==='Projectiles' || entry.tags.includes('Projectiles')
  if (track==='impact') return entry.category==='Impacts' || entry.tags.includes('Impacts')
  if (track==='status') return entry.category==='Status' || entry.tags.includes('Status')
  if (track==='ground') return ['Earth','Nature','Water','Fire'].includes(entry.category)
  return true
}

export function newClip(track: Track,effect: string,start: number): Clip {
  const requested = findEntry(effect)
  const entry = requested && matchesSource(track,requested) ? requested : library.find(item => matchesSource(track,item)) ?? library[0]
  return { id:crypto.randomUUID(),name:usesSource(track) ? entry.name : tracks[track],track,effect:entry.id,start,delay:0,
    duration:usesSource(track) ? Math.ceil(entry.seconds*projectFPS) : 30,speed:1,transition:0,distance:0,enabled:true,repeat:false,
    combat:{},particle:'magic',keys:[] }
}
export function newProject(initial: string,kind: ProjectKind = 'scene'): Project {
  const entry = findEntry(initial)
  const track = kind==='combo' ? 'action' : kind==='weapon' ? 'weapon' : kind==='knight' ? 'character' : kind==='target' ? 'target' : 'spell'
  const effect = kind==='knight' || kind==='weapon' || kind==='target' ? 'horizontal-slash' : entry?.id ?? 'fireball'
  return { version:1,id:crypto.randomUUID(),name:'Untitled '+kind,kind,updated:Date.now(),favorite:false,
    clips:[newClip(kind==='scene' && entry?.target ? 'action' : track,effect,0)],tracks:(Object.keys(tracks) as Track[]).map(id => ({ id,visible:true,enabled:true,collapsed:false })),
    combat:kind==='knight' ? {...standardCombat,animation:'idle'} : kind==='target' ? {...standardCombat,health:true} : standardCombat,export:kind==='weapon' ? {...standardExport,timing:'native'} : standardExport,background:null,loop:true,range:null }
}

export function projectFromDraft(draft: StudioDraft): Project {
  const entry = findEntry(draft.effect)
  const project = newProject(draft.effect,entry?.target ? 'scene' : 'spell')
  const [clip] = project.clips
  const speed = draft.speed ?? 1
  return { ...project,name:entry?.name ?? project.name,loop:draft.loop ?? project.loop,palette:draft.palette,
    combat:{...project.combat,...draft.combat,seed:draft.combat?.seed ?? draft.seed},
    clips:[{ ...clip,speed,duration:Math.ceil(clip.duration/speed),combat:draft.characters===undefined ? {} : {showActor:draft.characters},
      keys:(draft.appearance ? (Object.keys(identityAppearance) as AppearanceKey[]).filter(key => draft.appearance![key]!==identityAppearance[key]).map(property => ({
        id:crypto.randomUUID(),frame:0,property,value:draft.appearance![property],curve:'linear' as const,
      })) : []) }] } satisfies Project
}

export function propertiesFor(track: Track): Property[] {
  if (track==='marker') return []
  if (track==='movement') return ['x','y']
  if (track==='camera') return ['x','y','scaleX','scaleY','rotation']
  if (track==='shake') return ['x','y']
  if (track==='light') return ['light']
  return ['x','y','scaleX','scaleY','rotation','opacity',...(track==='particle' ? ['particles'] as const : []),
    ...(track==='trail' ? ['trail'] as const : []),'light','color']
}

export function propertyLimits(property: Exclude<Property,'color'>) {
  if (property==='particles') return ['Particle intensity',0,2,.05] as const
  if (property==='trail') return ['Trail intensity',0,2,.05] as const
  return appearanceParameters[property]
}
export function propertyDefault(property: Property) {
  if (property==='color') return '#ff9854'
  if (property==='particles' || property==='trail') return 1
  return identityAppearance[property]
}

function blend(a: number,b: number,t: number) { return a+(b-a)*t }
function fraction(a: Keyframe,b: Keyframe,frame: number) {
  let t = (frame-a.frame)/(b.frame-a.frame)
  if (a.curve==='constant') return 0
  if (a.curve==='ease in') return t*t
  if (a.curve==='ease out') return 1-(1-t)**2
  if (a.curve==='ease in-out') return t*t*(3-2*t)
  if (a.curve==='stepped') t = (Math.floor(frame/3)*3-a.frame)/(b.frame-a.frame)
  return Math.max(0,Math.min(1,t))
}

export function sampleKeys(keys: readonly Keyframe[],frame: number) {
  const style = { ...identityAppearance,particles:1,trail:1,color:undefined as string | undefined }
  for (const property of new Set(keys.map(key => key.property))) {
    const channel = keys.filter(key => key.property===property).sort((a,b) => a.frame-b.frame)
    const index = channel.findIndex(key => key.frame>frame)
    const left = index<0 ? channel.at(-1)! : channel[Math.max(0,index-1)]
    const right = index>0 ? channel[index] : left
    const t = left===right ? 0 : fraction(left,right,frame)
    if (left.property==='color' && right.property==='color') {
      const a = Number.parseInt(left.value.slice(1),16), b = Number.parseInt(right.value.slice(1),16)
      style.color = '#'+[16,8,0].map(bits => Math.round(blend((a>>bits)&255,(b>>bits)&255,t)).toString(16).padStart(2,'0')).join('')
    } else if (left.property!=='color' && right.property!=='color') style[left.property] = blend(left.value,right.value,t)
  }
  return style
}
