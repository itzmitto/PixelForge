import { knights } from './knights.ts'
import type { KnightId } from './knights.ts'

export type Ramp = readonly [string, string, string, string, string]
export const helmets = ['closed','gothic','bascinet','crest','crown','horns','halo','spire','antlers','hood','executioner','open','dragon','skull','veil'] as const
export const visors = ['slit','grille','split','beak','mask','open'] as const
export const pauldrons = ['lames','bulwark','claw','mantle','feathers','crystal','gothic','asymmetric','bare'] as const
export const cuirasses = ['forged','fluted','brigandine','scales','ribbed','vestment','masonry','fractured'] as const
export const extremities = ['plate','fluted','wraps','claws','bone'] as const
export type Material = 'steel' | 'iron' | 'silver' | 'gold' | 'bronze' | 'leather' | 'cloth' | 'mail' | 'bone' | 'stone' | 'crystal' | 'scale' | 'magic'

export const materialRamps: Record<Material, Ramp> = {
  steel:['#202737','#3b4b5c','#708595','#acbdc7','#edf0e3'],
  iron:['#201b25','#37303e','#5b505d','#847885','#b2a1ab'],
  silver:['#242938','#4b536b','#8b98ad','#bdcfda','#f4f3e5'],
  gold:['#352029','#64422d','#a9753e','#dcb064','#fff1b1'],
  bronze:['#2c2025','#54362d','#936044','#bc8b5a','#e9c68a'],
  leather:['#261c22','#3f2a2a','#664535','#90644c','#be926a'],
  cloth:['#161e2e','#293349','#485774','#677d96','#9da7b7'],
  mail:['#171a25','#2d333e','#485563','#6d7980','#abb5af'],
  bone:['#33292c','#65534a','#a08e71','#cdbc97','#f4e3ba'],
  stone:['#24252c','#45464d','#666a6a','#8e948c','#c9c7aa'],
  crystal:['#222840','#3b5d7c','#6a9db7','#a1d9e2','#f0fff2'],
  scale:['#291e2a','#51333a','#855144','#b87d56','#f3c98c'],
  magic:['#211a34','#3f2c56','#675286','#ad82bb','#f6cfe9'],
}

export const bodyKeys = ['height','torso','shoulders','arms','legs','head','pelvis','thickness','hands','feet','mass'] as const
export type Body = Record<typeof bodyKeys[number], number>
type BodyValues = readonly [number,number,number,number,number,number,number,number,number,number,number]
const bodies = {
  balanced: [1,1,1,1,1,1,1,1,1,1,1],
  tall: [1.08,1.1,1.03,1.09,1.1,.94,.96,1,.95,1,1.02],
  short: [.95,1.02,1.28,1.05,.86,1.02,1.23,1.23,1.18,1.12,1.35],
  broad: [1.06,1.12,1.34,1.1,.97,1.05,1.25,1.25,1.2,1.17,1.45],
  duelist: [1.07,.96,.78,1.07,1.09,.86,.81,.76,.83,.93,.8],
  assassin: [.98,.94,.81,.98,1.01,.92,.78,.71,.83,.86,.68],
  elder: [1.04,1.08,.82,1.12,.98,.98,.85,.82,.9,.91,.85],
  skeletal: [1.1,.94,.97,1.13,1.08,.9,.84,.72,.92,.92,.72],
  boss: [1.2,1.15,1.44,1.17,1.05,1.06,1.27,1.24,1.25,1.25,1.7],
} as const satisfies Record<string, BodyValues>

type Garment = 'cloak' | 'split' | 'ragged' | 'robe' | 'scarf' | 'tabard' | 'mantle' | 'none'
type Ornament = 'rivet' | 'sun' | 'crescent' | 'fang' | 'reliquary' | 'thorn' | 'rune' | 'star' | 'none'
type Kit = 'scabbard' | 'quiver' | 'pouches' | 'relic' | 'none'

export interface Armor {
  name: string
  metal: Ramp
  cloth: Ramp
  visor: string
  helmet: typeof helmets[number]
  shoulder: number
  cape: number
  chest?: number
  gauntlets?: number
  boots?: number
  belt?: string
  visorLight?: number
  helmetVisible?: boolean
  capeVisible?: boolean
  visorStyle?: typeof visors[number]
  shoulderStyle?: typeof pauldrons[number]
  chestStyle?: typeof cuirasses[number]
  gauntletStyle?: typeof extremities[number]
  bootStyle?: typeof extremities[number]
  leather?: string
  fabric?: string
  trim?: string
  roughness?: number
  wear?: number
  damage?: number
  body?: Partial<Body>
}

export const armorChoices = { helmet:helmets,visorStyle:visors,shoulderStyle:pauldrons,chestStyle:cuirasses,gauntletStyle:extremities,bootStyle:extremities }
type Design = readonly [
  body: keyof typeof bodies, helmet: Armor['helmet'], visor: typeof visors[number], shoulder: typeof pauldrons[number],
  chest: typeof cuirasses[number], extremities: typeof extremities[number], material: Material, trim: Material,
  cloth: string, ornament: Ornament, garment: Garment, equipment: Kit, cape: number, wear: number,
  emissive?: string, cut?: Partial<Body>,
]
const designs: Record<KnightId, Design> = {
  iron: ['balanced','closed','slit','lames','forged','plate','steel','bronze','#356d6b','rivet','split','scabbard',.9,.26],
  crimson: ['broad','crest','grille','gothic','forged','plate','iron','bronze','#a3363b','fang','tabard','scabbard',1.09,.52,'#d99874',{pelvis:1.04}],
  frost: ['tall','crown','split','lames','fluted','fluted','silver','crystal','#638baf','star','split','scabbard',.83,.13,'#c6fff5'],
  obsidian: ['short','horns','slit','bulwark','masonry','plate','iron','bronze','#553038','thorn','none','none',0,.42,'#e38461'],
  golden: ['balanced','halo','grille','gothic','fluted','fluted','gold','silver','#b38b86','sun','cloak','relic',1.18,.13],
  arcane: ['tall','spire','split','mantle','brigandine','wraps','magic','silver','#724498','rune','tabard','relic',1.06,.22,'#eca5ef'],
  emerald: ['duelist','antlers','open','feathers','scales','wraps','bronze','bone','#577c55','thorn','mantle','quiver',.75,.22],
  shadow: ['tall','hood','beak','asymmetric','brigandine','fluted','iron','silver','#4d335f','crescent','ragged','scabbard',1.26,.34,'#cc83a1'],

  'obsidian-executioner': ['broad','executioner','grille','asymmetric','fractured','plate','iron','bronze','#482d36','rivet','tabard','pouches',.48,.65,undefined,{height:1.13,head:1.17,hands:1.36}],
  'golden-sovereign': ['tall','crown','grille','gothic','fluted','fluted','gold','silver','#923c5d','sun','cloak','scabbard',1.36,.1,undefined,{shoulders:1.14,head:1.04}],
  'crimson-revenant': ['skeletal','gothic','beak','claw','fractured','claws','iron','bronze','#a63534','fang','ragged','none',1.08,.84,'#ee945d',{torso:1.08,mass:1.07}],
  'ashen-wanderer': ['balanced','bascinet','open','lames','brigandine','wraps','steel','leather','#79716a','rivet','ragged','scabbard',1.05,.69,undefined,{shoulders:.91,arms:1.07}],
  'moonlit-guardian': ['tall','bascinet','split','gothic','fluted','fluted','silver','crystal','#83a8b8','crescent','split','scabbard',1.11,.1,'#c4f1ed',{shoulders:.95,legs:1.16}],
  'dragonblood-champion': ['broad','dragon','beak','claw','scales','claws','scale','gold','#994a39','fang','split','none',.96,.29,'#ffb96c',{head:1.16,arms:1.16}],
  'iron-colossus': ['broad','executioner','slit','bulwark','masonry','plate','steel','iron','#4a6166','rivet','none','none',0,.33,undefined,{shoulders:1.52,thickness:1.41,feet:1.37,hands:1.43}],
  'cathedral-sentinel': ['tall','spire','grille','gothic','fluted','fluted','silver','bronze','#716279','reliquary','tabard','relic',1.32,.32,undefined,{height:1.17,torso:1.21,shoulders:1.16}],
  'bronze-warlord': ['short','open','open','asymmetric','brigandine','wraps','bronze','bone','#955c49','fang','mantle','pouches',.73,.46,undefined,{hands:1.29,head:1.13}],
  'frostbound-sentinel': ['broad','crown','split','crystal','forged','claws','crystal','silver','#91bdcb','star','split','none',.91,.32,'#bcf9ff',{height:1.12,shoulders:1.22}],
  'mountain-bastion': ['short','closed','grille','bulwark','masonry','plate','stone','bronze','#676651','reliquary','tabard','none',.52,.47,undefined,{shoulders:1.49,pelvis:1.36,thickness:1.43}],
  'ruined-titan': ['boss','gothic','split','asymmetric','fractured','bone','stone','magic','#635d69','rune','ragged','relic',.94,.96,'#a6e2b4',{height:1.26,arms:1.25,head:.94}],
  'hollow-blade': ['assassin','hood','mask','bare','brigandine','wraps','leather','iron','#454c59','none','scarf','scabbard',.89,.36,undefined,{head:.97,arms:1.04}],
  'raven-duelist': ['duelist','gothic','beak','feathers','scales','claws','iron','silver','#576579','thorn','mantle','scabbard',.86,.13,undefined,{height:1.13,arms:1.13}],
  'ember-assassin': ['assassin','hood','slit','mantle','brigandine','wraps','leather','bronze','#983d38','fang','scarf','pouches',1.24,.42,undefined,{height:.93,legs:1.07}],
  'silver-ranger': ['duelist','hood','open','bare','brigandine','wraps','silver','leather','#647963','crescent','scarf','quiver',.71,.24,undefined,{height:1,torso:1.05}],
  'graveborn-sorcerer': ['elder','skull','mask','claw','ribbed','bone','bone','bronze','#51445b','reliquary','robe','relic',1.02,.52,'#a0cfad',{height:1.09,arms:1.2,head:1.07}],
  'astral-arcanist': ['tall','veil','mask','mantle','vestment','wraps','magic','silver','#6464a0','star','robe','relic',1.14,.11,'#e1bfef',{shoulders:.83,pelvis:.87,hands:.85}],
  'sunfire-hierophant': ['balanced','halo','split','gothic','vestment','fluted','gold','bone','#c8ae8a','sun','robe','relic',1.04,.17,'#ffdc8c',{height:1.12,torso:1.16}],
  'voidbound-warlock': ['elder','veil','slit','asymmetric','vestment','claws','magic','iron','#392c55','rune','robe','none',1.17,.54,'#ae8cd7',{height:1.12,shoulders:.91,arms:1.26}],
  'fallen-monarch': ['boss','crown','open','gothic','fluted','fluted','bronze','gold','#8a455c','sun','ragged','scabbard',1.39,.76,'#e09a73',{shoulders:1.16,legs:1.13,head:1.18}],
  'abyssal-juggernaut': ['boss','horns','grille','bulwark','fractured','claws','iron','crystal','#37334d','rune','none','none',0,.78,'#b895ee',{shoulders:1.55,thickness:1.42,hands:1.45,feet:1.34}],
  'bone-legion-champion': ['skeletal','skull','open','claw','ribbed','bone','bone','iron','#746457','fang','tabard','scabbard',.78,.63,undefined,{legs:1.16,pelvis:.76,head:1.09}],
  'eternal-flame-warden': ['boss','dragon','split','crystal','fractured','claws','stone','bronze','#974b37','sun','split','relic',1.02,.92,'#ff9960',{height:1.23,torso:1.21,shoulders:1.31}],
}

function color(hex: string, gain: number, bias: readonly number[]) {
  const packed = Number.parseInt(hex.slice(1),16)
  return '#'+[16,8,0].map((shift,i) => Math.round(Math.min(255,((packed>>shift)&255)*gain+bias[i])).toString(16).padStart(2,'0')).join('')
}
export function clothRamp(hex: string): Ramp {
  return [color(hex,.23,[8,5,12]),color(hex,.55,[5,3,7]),hex,color(hex,1.14,[16,14,16]),color(hex,1.2,[41,33,27])]
}

export interface CharacterArmor extends Armor {
  body: Body
  material: Material
  trimRamp: Ramp
  leatherRamp: Ramp
  fabricRamp: Ramp
  ornament: Ornament
  garment: Garment
  equipment: Kit
  visorStyle: typeof visors[number]
  shoulderStyle: typeof pauldrons[number]
  chestStyle: typeof cuirasses[number]
  gauntletStyle: typeof extremities[number]
  bootStyle: typeof extremities[number]
  roughness: number
  wear: number
  damage: number
  visorLight: number
}
const base = new Map<KnightId,CharacterArmor>()
const overrides = new WeakMap<Armor, Map<KnightId,CharacterArmor>>()

export function getArmor(id: KnightId = 'iron', custom?: Armor): CharacterArmor {
  let standard = base.get(id)
  if (!standard) {
    const [shape,helmet,visorStyle,shoulderStyle,chestStyle,extremity,material,trim,cloth,ornament,garment,equipment,cape,wear,emission,cut] = designs[id]
    const body = Object.fromEntries(bodyKeys.map((key,i) => [key,cut?.[key] ?? bodies[shape][i]])) as Body
    standard = { name:knights[id][0],body,helmet,visorStyle,shoulderStyle,chestStyle,gauntletStyle:extremity,bootStyle:extremity,
      material,trimRamp:materialRamps[trim],metal:materialRamps[material],cloth:clothRamp(cloth),leatherRamp:materialRamps.leather,
      fabricRamp:clothRamp(cloth),ornament,garment,equipment,cape,shoulder:1,wear,damage:wear*.66,
      roughness:material==='stone' ? .92 : material==='gold' || material==='silver' ? .12 : .43,
      visor:emission ?? '#261e29',visorLight:emission ? .85 : 0 }
    base.set(id,standard)
  }
  if (!custom) return standard
  let cache = overrides.get(custom)
  if (!cache) { cache = new Map(); overrides.set(custom,cache) }
  let resolved = cache.get(id)
  if (!resolved) {
    resolved = { ...standard,...custom,body:{...standard.body,...custom.body},
      trimRamp:custom.trim ? clothRamp(custom.trim) : standard.trimRamp,
      leatherRamp:custom.leather ? clothRamp(custom.leather) : standard.leatherRamp,
      fabricRamp:custom.fabric ? clothRamp(custom.fabric) : standard.fabricRamp }
    cache.set(id,resolved)
  }
  return resolved
}
