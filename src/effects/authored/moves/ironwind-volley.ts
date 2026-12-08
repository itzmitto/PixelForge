import { makeMove, stance } from '../../move-stage.ts'
import type { Pose } from '../../combat-actor.ts'

const aim: Pose = {
  ...stance, hip:[-1,-17], chest:[-2,-30], elbow:[8,-29], hand:[18,-27], rear:[-9,-27],
  frontFoot:[10,-2], backFoot:[-12,-2], turn:0.21, look:0.02,
}
const loose: Pose = { ...aim, chest:[0,-29], rear:[-13,-28], look:-0.12 }
const reset: Pose = { ...aim, hip:[0,-16], chest:[2,-29], elbow:[9,-24], hand:[16,-24], rear:[3,-23], turn:-0.1 }
const rest: Pose = { ...stance, frontFoot:aim.frontFoot, backFoot:aim.backFoot }

export default makeMove({
  id:'ironwind-volley', name:'Ironwind Volley',
  description:'Draw a recurved bow and launch three luminous arrows, each with a separate impact.',
  frames:117, poster:39, seed:97061, palette:['#263238','#586d62','#88a786','#bbdac0','#e3f6c5','#ffffe9'],
  kind:'bow', stop:0.055, hits:[1.14,1.83,2.52],
  keys:[[0,stance],[0.48,aim],[0.86,aim],[0.93,loose,{curve:'decelerate'}],[1.14,reset],[1.4,aim],
    [1.55,aim],[1.61,loose,{curve:'decelerate'}],[1.83,reset],[2.09,aim],
    [2.24,aim],[2.31,loose,{curve:'decelerate'}],[2.56,reset],[3.1,rest,{cadence:15}],[3.9,rest]],
})
