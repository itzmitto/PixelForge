import { bevel, bronze, cinder, face, gem, gloom, haft, quartz, rime, steel, storm } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const swords = {
  longsword: { name: 'Iron Longsword', grip: 'blade', rear: 0, length: 34, weight: 1, contact: [33,0], shapes: [
    ...haft(-9,6), ...bevel(bronze, [2,-8],[6,-7],[8,0],[6,7],[2,8],[4,0]),
    ...bevel(steel, [6,-4],[26,-4],[34,0],[26,4],[6,4]), ...gem(-8,0,2,steel),
  ] },
  greatsword: { name: 'Greatsword', grip: 'heavy', rear: -10, length: 46, weight: 1.53, contact: [44,0], shapes: [
    ...haft(-16,10), ...bevel(steel,[4,-9],[10,-12],[9,-4],[9,4],[10,12],[4,9]),
    ...bevel(steel,[9,-6],[13,-7],[14,-5],[36,-5],[46,0],[36,5],[14,5],[13,7],[9,6]), ...gem(11,0,3,bronze),
  ] },
  katana: { name: 'Katana', grip: 'blade', rear: -6, length: 37, weight: 0.8, contact: [35,-7], shapes: [
    ...haft(-12,5,obsidianWrap()), ...bevel(bronze,[3,-6],[5,-5],[5,5],[3,6]),
    ...bevel(steel,[5,-2],[23,-3],[32,-6],[37,-11],[35,-4],[25,0],[5,2]),
    face(steel[3],[15,-0.5],[29,-3],[33,-5],[29,-2],[15,0.4]),
  ] },
  flameblade: { name: 'Flameblade', grip: 'blade', rear: 0, length: 36, weight: 1.08, contact: [34,-1], element: 'fire', glint: [30,-1], shapes: [
    ...haft(-9,6,bronze), ...bevel(cinder,[2,-7],[8,-9],[6,-2],[8,7],[2,5]),
    ...bevel(cinder,[6,-3],[14,-7],[19,-4],[22,-8],[27,-5],[36,-1],[29,4],[21,3],[16,7],[12,3],[6,3]),
    face(cinder[3],[12,-1],[22,-3],[30,-1],[23,1],[16,2]),
  ] },
  frostblade: { name: 'Frostblade', grip: 'blade', rear: 0, length: 38, weight: 1.14, contact: [36,-1], element: 'ice', glint: [30,-3], shapes: [
    ...haft(-9,7), ...bevel(rime,[2,-8],[8,-11],[12,-6],[7,-2],[7,4],[9,9],[3,7]),
    ...bevel(rime,[8,-3],[17,-7],[16,-4],[26,-6],[38,-1],[26,5],[16,4],[12,7],[9,3]), ...gem(13,0,3,rime),
  ] },
  thunderblade: { name: 'Thunderblade', grip: 'blade', rear: 0, length: 34, weight: 0.87, contact: [33,2], element: 'lightning', glint: [24,1], shapes: [
    ...haft(-9,7,storm), ...bevel(bronze,[1,-7],[9,-4],[6,0],[9,4],[1,7],[4,0]),
    ...bevel(storm,[6,-3],[19,-7],[18,-2],[28,-4],[26,0],[34,2],[22,6],[24,1],[15,4],[15,0],[6,3]),
  ] },
  voidblade: { name: 'Voidblade', grip: 'blade', rear: 0, length: 40, weight: 1.2, contact: [38,-2], element: 'shadow', glint: [24,3], shapes: [
    ...haft(-10,6,gloom), ...bevel(gloom,[2,-8],[8,-10],[12,-6],[7,-3],[7,3],[12,6],[8,10],[2,8]),
    ...bevel(gloom,[7,-3],[18,-6],[30,-6],[40,-2],[34,4],[24,6],[10,4]),
    face(gloom[0],[14,0],[22,-3],[34,-2],[27,2],[18,2]), ...gem(12,0,2,quartz),
  ] },
  crystal: { name: 'Crystal Sword', grip: 'blade', rear: 0, length: 34, weight: 1.15, contact: [32,-2], element: 'arcane', glint: [24,-5], shapes: [
    ...haft(-8,7,quartz), ...bevel(quartz,[6,-1],[12,-8],[15,-6],[20,-10],[28,-7],[34,-2],[30,3],[19,8],[14,5],[8,6]),
    ...gem(20,-1,6,rime), ...gem(5,0,4,quartz),
  ] },
} satisfies Record<string, Gear>

function obsidianWrap() {
  return ['#222035','#522d46','#936b7c','#e8cfb9'] as const
}
