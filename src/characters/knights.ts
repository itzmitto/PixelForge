type Metal = readonly [string, string, string, string, string]
export interface Armor {
  name: string
  metal: Metal
  cloth: Metal
  visor: string
  helmet: 'closed' | 'crest' | 'crown' | 'horns' | 'halo' | 'spire' | 'antlers' | 'hood'
  shoulder: number
  cape: number
  chest?: number
  gauntlets?: number
  boots?: number
  belt?: string
  visorLight?: number
}

export const knights = {
  iron: { name: 'Iron Knight', metal: ['#263144','#405467','#648394','#a5bcbc','#e8ecdf'], cloth: ['#142e3d','#184953','#23636a','#3b8280','#6eb19b'], visor: '#9befe0', helmet: 'closed', shoulder: 1, cape: 1 },
  crimson: { name: 'Crimson Vanguard', metal: ['#351d2c','#69303b','#a34549','#df7462','#ffd0a1'], cloth: ['#321423','#561c2d','#8a283a','#b94145','#f06a57'], visor: '#ffcb70', helmet: 'crest', shoulder: 1.28, cape: 1.22 },
  frost: { name: 'Frost Guardian', metal: ['#19243c','#30456a','#517fa1','#96d5df','#e5fbef'], cloth: ['#21334d','#344f75','#627ba1','#9cb0c7','#cfe4ee'], visor: '#eaffff', helmet: 'crown', shoulder: 1.16, cape: 0.78 },
  obsidian: { name: 'Obsidian Sentinel', metal: ['#1e1828','#33263b','#57435b','#8b6370','#c39898'], cloth: ['#22121d','#301923','#51263a','#6e3447','#a45459'], visor: '#fa8356', helmet: 'horns', shoulder: 1.46, cape: 0 },
  golden: { name: 'Golden Paladin', metal: ['#41283c','#754733','#b27840','#e6b95d','#fff3b4'], cloth: ['#4b344d','#78566c','#ad8490','#e3bcac','#fff0d6'], visor: '#fff2a1', helmet: 'halo', shoulder: 1.33, cape: 1.38 },
  arcane: { name: 'Arcane Knight', metal: ['#231b44','#463369','#7154a0','#ac84dc','#efd2ff'], cloth: ['#261545','#3e205f','#6c3e87','#ae58be','#e78ee0'], visor: '#ff9dfa', helmet: 'spire', shoulder: 0.88, cape: 1.13 },
  emerald: { name: 'Emerald Warden', metal: ['#182d32','#31534c','#497858','#83bd72','#d5eab0'], cloth: ['#142c2a','#244e3a','#386e42','#68914b','#a6c76b'], visor: '#dbff94', helmet: 'antlers', shoulder: 1.04, cape: 0.82 },
  shadow: { name: 'Shadow Crusader', metal: ['#161528','#262238','#403c58','#69728e','#adb5d2'], cloth: ['#100e20','#201831','#352444','#5a345e','#8b5483'], visor: '#ff87ad', helmet: 'hood', shoulder: 0.78, cape: 1.53 },
} as const satisfies Record<string, Armor>

export type KnightId = keyof typeof knights
