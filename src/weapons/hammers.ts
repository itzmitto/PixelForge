import { bevel, bronze, face, gem, haft, obsidian, steel, storm } from './geometry.ts'
import type { Gear } from './geometry.ts'

export const hammers = {
  warhammer: { name: 'Warhammer', grip: 'heavy', rear: -10, length: 32, weight: 1.57, contact: [28,7], shapes: [
    ...haft(-15,28), ...bevel(steel,[18,-11],[29,-11],[33,-7],[31,6],[26,10],[19,7],[16,2]),
    face(steel[1],[20,-9],[28,-9],[28,-6],[20,-6]), ...gem(24,0,3,bronze),
  ] },
  thunderhammer: { name: 'Thunder Hammer', grip: 'heavy', rear: -11, length: 35, weight: 1.64, contact: [30,9], element: 'lightning', glint: [28,0], shapes: [
    ...haft(-17,31,storm), ...bevel(storm,[20,-13],[28,-14],[35,-9],[34,9],[28,14],[20,13],[18,7],[14,4],[15,-5],[18,-7]),
    ...gem(27,0,6,storm), face(storm[3],[26,-7],[29,-4],[26,0],[29,1],[24,7],[26,2],[24,0]),
  ] },
  stonemaul: { name: 'Stone Maul', grip: 'heavy', rear: -12, length: 40, weight: 1.92, contact: [35,8], element: 'earth', shapes: [
    ...haft(-20,33), ...bevel(obsidian,[19,-9],[24,-15],[35,-15],[41,-8],[40,7],[34,12],[23,11],[17,4]),
    face(obsidian[0],[25,-12],[29,-8],[27,-3],[34,1],[28,-2],[31,5],[29,9],[29,4],[24,-2],[27,-8]),
    face(bronze[2],[17,-4],[20,-6],[23,3],[20,5]),
  ] },
  holyhammer: { name: 'Holy Hammer', grip: 'heavy', rear: -9, length: 34, weight: 1.42, contact: [30,11], element: 'holy', glint: [26,0], shapes: [
    ...haft(-15,30,bronze), ...bevel(bronze,[18,-9],[23,-9],[26,-13],[30,-13],[35,-8],[35,8],[30,13],[26,13],[23,9],[18,9],[16,3],[16,-3]),
    ...gem(26,0,5,bronze), face(bronze[3],[25,-6],[27,-6],[27,-1],[31,-1],[31,1],[27,1],[27,6],[25,6],[25,1],[21,1],[21,-1],[25,-1]),
  ] },
} satisfies Record<string, Gear>
