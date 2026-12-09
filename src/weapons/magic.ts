import { bevel, bronze, cinder, face, gem, gloom, haft, obsidian, quartz, rime, storm } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const magic = {
  firestaff: { name: 'Fire Staff', grip: 'cast', rear: -8, length: 35, weight: 1.16, element: 'fire', glint: [30,0], shapes: [
    ...haft(-21,24,obsidian), ...bevel(bronze,[21,-2],[22,-8],[33,-9],[36,-5],[26,-6],[24,0],[26,6],[36,5],[33,9],[22,8],[21,2]), ...gem(31,0,4,cinder),
  ] },
  froststaff: { name: 'Frost Staff', grip: 'cast', rear: -8, length: 39, weight: 1.2, element: 'ice', glint: [32,0], shapes: [
    ...haft(-22,29,rime), ...bevel(rime,[24,-3],[25,-8],[33,-11],[31,-5],[39,0],[31,5],[33,11],[25,8],[24,3]), ...gem(31,0,5,rime),
  ] },
  lightningstaff: { name: 'Lightning Staff', grip: 'cast', rear: -8, length: 36, weight: 1.08, element: 'lightning', glint: [29,0], shapes: [
    ...haft(-21,29,storm), ...bevel(storm,[22,-4],[29,-9],[37,-6],[32,-2],[28,-3],[27,2],[34,5],[35,9],[26,8],[22,3]), ...gem(30,0,3,storm),
  ] },
  necrostaff: { name: 'Necromancer Staff', grip: 'cast', rear: -10, length: 37, weight: 1.17, element: 'shadow', glint: [30,-2], shapes: [
    ...haft(-21,28,gloom), ...bevel(gloom,[21,-4],[28,-5],[33,-9],[38,-8],[36,-4],[39,0],[36,4],[38,8],[33,9],[28,5],[21,4]),
    face(gloom[0],[30,-5],[33,-5],[33,-1],[30,-1]), face(gloom[0],[30,1],[33,1],[33,5],[30,5]),
  ] },
  wand: { name: 'Crystal Wand', grip: 'cast', rear: 0, length: 21, weight: 0.54, element: 'arcane', glint: [18,0], shapes: [
    ...haft(-7,16,quartz), ...bevel(bronze,[11,-2],[15,-5],[19,-3],[15,0],[19,3],[15,5],[11,2]), ...gem(18,0,3,quartz),
  ] },
  orb: { name: 'Magic Orb', grip: 'cast', rear: 0, length: 10, weight: 0.72, element: 'arcane', glint: [7,-2], shapes: [
    ...bevel(bronze,[-4,1],[-1,7],[6,9],[12,4],[13,0],[9,4],[5,6],[0,4]), ...gem(5,-1,7,quartz), ...gem(6,-2,3,rime),
  ] },
} satisfies Record<string, Gear>
