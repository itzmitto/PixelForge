import { makeMove, stance } from '../../move-stage.ts'
import type { Pose } from '../../combat-actor.ts'

const draw: Pose = {
  ...stance, root:-51, hip:[-2,-17], chest:[-5,-31], elbow:[-10,-33], hand:[-16,-35],
  rear:[9,-25], frontFoot:[12,-2], backFoot:[-24,-2], turn:0.5, look:-0.13,
}
const coil: Pose = { ...draw, hip:[-4,-13], chest:[-7,-27], hand:[-12,-38], look:-0.21 }
const cast: Pose = {
  ...stance, root:-24, hip:[1,-15], chest:[7,-27], elbow:[14,-29], hand:[23,-26],
  rear:[-12,-20], frontFoot:[14,-2], backFoot:[-19,-2], turn:-0.50, hipTurn:-0.22,
}
const recoil: Pose = { ...cast, root:-25, chest:[5,-25], hand:[18,-22], rear:[-11,-19], frontFoot:[15,-2], backFoot:[-18,-2] }
const rest: Pose = { ...stance, root:-24, frontFoot:[10,-2], backFoot:[-10,-2] }

export default makeMove({
  id:'frost-javelin', name:'Frost Javelin',
  description:'Conjure a long crystalline spear, throw it overhead and burst into cold splinters on contact.',
  frames:102, poster:61, seed:31728, palette:['#1b2b48','#265b85','#4fa7c9','#87dce8','#d0f9ff','#f8ffff'],
  kind:'spear', stop:0.12, hits:[1.88],
  keys:[[0,stance],[0.79,draw,{cadence:15,step:[5,0]}],[1.23,coil],[1.46,cast,{curve:'accelerate',step:[7,3]}],
    [1.64,recoil],[2.51,rest,{step:[2,5]}],[3.4,rest]],
})
