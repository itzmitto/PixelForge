import type { Status } from '../../characters/targets.ts'
import type { Palette } from '../pixels.ts'

export const statusPalette: Record<Status, Palette> = {
  physical: ['#30273e','#624c62','#9d7379','#d5a78b','#f4d0a6','#fff5dc'],
  fire: ['#30192e','#683044','#bc442e','#ef773e','#ffc863','#fff5bc'],
  ice: ['#172747','#385879','#3e94bd','#7cd3df','#bef7ef','#faffff'],
  lightning: ['#282149','#47418f','#667cdc','#a1b6ff','#caeaff','#f8ffff'],
  water: ['#152346','#254975','#317d9d','#4dbbdb','#96e0eb','#e4ffff'],
  earth: ['#2b2235','#55424c','#90644c','#c68c5c','#e7ba78','#fff0bc'],
  wind: ['#1b303a','#355760','#537e78','#87b7a3','#bee3cd','#f7fff0'],
  arcane: ['#272042','#544080','#8358a8','#b778d2','#e1b5ed','#fff0fd'],
  shadow: ['#181328','#37203e','#6b345e','#9a4a8f','#cf79be','#ffcced'],
  holy: ['#31273b','#725145','#b1804d','#e3b160','#f9d883','#fff9da'],
  poison: ['#232540','#3b4554','#667646','#99ac48','#cbd96e','#f2ffc4'],
  nature: ['#1e2d38','#3a5443','#5b8847','#8fba5a','#c1db8a','#f0f9ce'],
}
