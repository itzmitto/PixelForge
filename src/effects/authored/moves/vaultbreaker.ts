import { makeMove, stance, lifted } from '../../move-stage.ts'
import type { Pose } from '../../combat-actor.ts'

const squat: Pose = {
  ...stance, root:-43, hip:[-4,-10], chest:[-5,-22], elbow:[-8,-30], hand:[-11,-33],
  frontFoot:[13,-2], backFoot:[-13,-2], turn:0.34, hipTurn:0.2,
}
const spring: Pose = { ...stance, root:-8, chest:[2,-30], elbow:[6,-32], hand:[12,-36],
  frontFoot:[9,-1], backFoot:[-12,-5], turn:0.28, look:-0.21 }
const apex: Pose = { ...spring, root:-4, hip:[1,-14], frontFoot:[10,-7], backFoot:[-12,-2], look:0.03 }
const land: Pose = {
  ...stance, root:1, hip:[4,-9], chest:[10,-20], elbow:[16,-16], hand:[21,-12],
  frontFoot:[17,-2], backFoot:[-13,-2], turn:-0.26, look:0.17,
}
const rebound: Pose = { ...land, hip:[3,-10], chest:[8,-22], hand:[20,-13], look:0.09 }
const rest: Pose = { ...stance, root:1, frontFoot:[14,-2], backFoot:[-10,-2] }

export default makeMove({
  id:'vaultbreaker', name:'Vaultbreaker',
  description:'Leap with a massive war hammer and drive a shockwave through a row of fractured stone.',
  frames:110, poster:44, seed:30152, palette:['#30282c','#6d503a','#b37d50','#e6ac66','#f9d99a','#fff2d6'],
  kind:'hammer', stop:0.15, hits:[1.32],
  keys:[[0,stance],[0.43,squat,{step:[4,3],cadence:15}],[0.76,lifted(spring,18),{curve:'decelerate'}],
    [1.04,lifted(apex,29)],[1.32,land,{curve:'accelerate'}],[1.58,rebound],[2.24,rest,{step:[2,3]}],[3.65,rest]],
})
