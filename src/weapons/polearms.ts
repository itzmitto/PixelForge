import { bevel, bronze, face, gem, gloom, haft, rime, steel } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const polearms = {
  spear: { name: 'Spear', grip: 'thrust', rear: -13, length: 43, weight: 1.05, contact: [43,0], shapes: [
    ...haft(-22,33), ...bevel(steel,[28,0],[33,-4],[43,0],[33,4]), ...gem(29,0,2,bronze),
  ] },
  halberd: { name: 'Halberd', grip: 'heavy', rear: -12, length: 42, weight: 1.5, contact: [39,0], shapes: [
    ...haft(-20,36), ...bevel(steel,[26,1],[22,-10],[30,-13],[34,-10],[32,-5],[42,0],[34,3],[32,9],[28,7]), ...gem(29,0,3,bronze),
  ] },
  trident: { name: 'Trident', grip: 'thrust', rear: -12, length: 41, weight: 1.14, contact: [40,0], shapes: [
    ...haft(-20,31,bronze), ...bevel(rime,[27,-2],[28,-6],[36,-11],[39,-10],[34,-6],[32,-3],[36,-2],[41,0],[36,2],[32,3],[34,6],[39,10],[36,11],[28,6],[27,2]),
  ] },
  scythe: { name: 'Reaper Scythe', grip: 'heavy', rear: -12, length: 32, weight: 1.32, contact: [24,-14], element: 'shadow', glint: [23,-14], shapes: [
    ...haft(-21,31,gloom), ...bevel(gloom,[27,3],[23,-8],[17,-14],[6,-19],[12,-22],[23,-19],[31,-13],[34,-4],[33,0]),
    face(gloom[3],[9,-20],[19,-18],[28,-12],[31,-6],[27,-11],[18,-16]), ...gem(28,-2,3,gloom),
  ] },
} satisfies Record<string, Gear>
