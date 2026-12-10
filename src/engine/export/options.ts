export const frameCounts = [12,24,30,48,60,90,120,180,240] as const
export const exportRates = [12,15,24,30,60] as const
export const exportModes = {
  sheet: 'PNG sprite sheet', json: 'JSON metadata', pair: 'PNG + JSON ZIP',
  frames: 'Individual PNG frames ZIP', complete: 'Complete animation ZIP',
} as const
export const renderSets = {
  combat: 'Full combat',character:'Character only',equipped:'Character and equipment',weapon:'Weapon only',spell:'Spell only',
  target:'Target reaction',ground:'Ground only',back:'Back effects',front:'Front effects',light:'Emissive light',
} as const
export type RenderSet = keyof typeof renderSets
export type ExportMode = keyof typeof exportModes

export interface AtlasOptions {
  count: number
  fps: number
  seconds: number
  timing: 'frames' | 'native' | 'custom'
  loopMode?: 'source' | 'one-shot' | 'loop' | 'ping-pong'
  columns: number
  padding: number
  scale: number
  width: number
  height: number
  background: string | null
  mode: ExportMode
  set: RenderSet
  separated: boolean
}

export const standardExport: AtlasOptions = {
  count:60,fps:30,seconds:2,timing:'frames',columns:10,padding:0,scale:1,width:0,height:0,
  background:null,mode:'pair',set:'combat',separated:false,
}

