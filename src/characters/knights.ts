import type { ClipId } from './animations/catalog.ts'
import type { WeaponId } from '../weapons/catalog.ts'

export const characterCategories = ['Knights','Heavy Knights','Paladins','Dark Knights','Warriors','Assassins','Rangers','Sorcerers','Necromancers','Guardians','Undead','Royal Champions','Boss Characters'] as const
export const characterViews = ['three-quarter','side','front','rear'] as const
export type CharacterView = typeof characterViews[number]
type Entry = readonly [name: string, category: typeof characterCategories[number], armor: 'Light' | 'Medium' | 'Heavy' | 'Ceremonial', weapon: WeaponId, ...specialties: string[]]

// Specialties describe the character's loadout; the combat editor accepts the entire arsenal.
export const knights = {
  iron: ['Iron Knight','Knights','Medium','longsword','Longswords','Shields'],
  crimson: ['Crimson Vanguard','Warriors','Heavy','greatsword','Greatswords','Axes'],
  frost: ['Frost Guardian','Guardians','Heavy','spear','Spears','Shields'],
  obsidian: ['Obsidian Sentinel','Dark Knights','Heavy','battleaxe','Axes','Hammers'],
  golden: ['Golden Paladin','Paladins','Heavy','holyhammer','Hammers','Shields'],
  arcane: ['Arcane Knight','Knights','Medium','firestaff','Staffs','Longswords'],
  emerald: ['Emerald Warden','Rangers','Medium','longbow','Bows','Spears'],
  shadow: ['Shadow Crusader','Dark Knights','Medium','flameblade','Greatswords','Daggers'],

  'obsidian-executioner': ['Obsidian Executioner','Dark Knights','Heavy','executioner','Axes','Greatswords','Hammers'],
  'golden-sovereign': ['Golden Sovereign','Royal Champions','Heavy','longsword','Longswords','Shields','Staffs'],
  'crimson-revenant': ['Crimson Revenant','Undead','Medium','flameblade','Greatswords','Axes'],
  'ashen-wanderer': ['Ashen Wanderer','Knights','Medium','longsword','Longswords','Crossbows','Shields'],
  'moonlit-guardian': ['Moonlit Guardian','Paladins','Medium','halberd','Halberds','Longswords','Shields'],
  'dragonblood-champion': ['Dragonblood Champion','Royal Champions','Heavy','greatsword','Greatswords','Spears','Axes'],
  'iron-colossus': ['Iron Colossus','Heavy Knights','Heavy','warhammer','Hammers','Greatswords','Shields'],
  'cathedral-sentinel': ['Cathedral Sentinel','Heavy Knights','Heavy','halberd','Halberds','Hammers','Shields'],
  'bronze-warlord': ['Bronze Warlord','Warriors','Heavy','battleaxe','Axes','Spears','Shields'],
  'frostbound-sentinel': ['Frostbound Sentinel','Guardians','Heavy','spear','Spears','Greatswords','Shields'],
  'mountain-bastion': ['Mountain Bastion','Guardians','Heavy','warhammer','Hammers','Axes','Shields'],
  'ruined-titan': ['Ruined Titan','Boss Characters','Heavy','greatsword','Greatswords','Hammers','Halberds'],
  'hollow-blade': ['Hollow Blade','Assassins','Light','shadowdagger','Daggers','Crossbows'],
  'raven-duelist': ['Raven Duelist','Warriors','Light','katana','Longswords','Daggers'],
  'ember-assassin': ['Ember Assassin','Assassins','Light','twins','Daggers','Crossbows'],
  'silver-ranger': ['Silver Ranger','Rangers','Light','longbow','Bows','Crossbows','Daggers'],
  'graveborn-sorcerer': ['Graveborn Sorcerer','Necromancers','Ceremonial','scythe','Scythes','Staffs','Wands'],
  'astral-arcanist': ['Astral Arcanist','Sorcerers','Ceremonial','firestaff','Staffs','Wands'],
  'sunfire-hierophant': ['Sunfire Hierophant','Paladins','Ceremonial','holyhammer','Hammers','Staffs','Shields'],
  'voidbound-warlock': ['Voidbound Warlock','Sorcerers','Ceremonial','firestaff','Staffs','Wands','Scythes'],
  'fallen-monarch': ['Fallen Monarch','Boss Characters','Heavy','greatsword','Greatswords','Longswords','Shields'],
  'abyssal-juggernaut': ['Abyssal Juggernaut','Boss Characters','Heavy','warhammer','Hammers','Axes','Greatswords'],
  'bone-legion-champion': ['Bone Legion Champion','Undead','Medium','spear','Spears','Axes','Shields'],
  'eternal-flame-warden': ['Eternal Flame Warden','Boss Characters','Heavy','halberd','Halberds','Staffs','Greatswords'],
} as const satisfies Record<string, Entry>

export type KnightId = keyof typeof knights
export const characterIds = Object.keys(knights) as KnightId[]
export const legacyCharacterIds = ['iron','crimson','frost','obsidian','golden','arcane','emerald','shadow'] as const
export const characterFavorite = (id: KnightId) => 'character-' + id

export const characterPreviews = {
  idle: 'Idle',
  walking: 'Walking',
  running: 'Running',
  combatIdle: 'Combat idle',
  sword: 'Attack',
  staff: 'Casting',
  damage: 'Hit reaction',
  death: 'Death',
  equipment: 'Equipment',
} as const satisfies Record<ClipId & ('idle' | 'walking' | 'running' | 'combatIdle' | 'sword' | 'staff' | 'damage' | 'death') | 'equipment', string>
export type CharacterPreview = keyof typeof characterPreviews

export function characterAttack(grip: import('../weapons/geometry.ts').Grip): ClipId {
  switch (grip) {
    case 'heavy': return 'heavy'
    case 'thrust': return 'thrust'
    case 'dual': return 'dual'
    case 'bow': return 'bow'
    default: return 'sword'
  }
}
