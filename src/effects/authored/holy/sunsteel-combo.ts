import { guard, makeBlade } from '../../blade-choreography.ts'
import type { Pose } from '../../combat-actor.ts'

const coil: Pose = {
  ...guard, root: -29, hip: [-4,-13], chest: [-7,-25], elbow: [-10,-28], hand: [-13,-34],
  rear: [6,-23], frontFoot: [14,-2], backFoot: [-12,-2], turn: 0.41, hipTurn: 0.23,
}
const cut: Pose = {
  ...guard, root: 4, hip: [3,-14], chest: [9,-26], elbow: [17,-23], hand: [24,-25],
  rear: [-7,-20], frontFoot: [13,-2], backFoot: [-14,-2], turn: -0.29,
}
const low: Pose = {
  ...cut, root: 0, hip: [-2,-10], chest: [-4,-22], elbow: [0,-17], hand: [9,-15],
  rear: [5,-21], frontFoot: [17,-2], backFoot: [-10,-2], turn: 0.45,
}
const rise: Pose = { ...cut, root: 5, hip: [2,-16], chest: [8,-28], hand: [23,-24], turn: -0.25 }
const high: Pose = {
  ...cut, root: 2, hip: [-2,-17], chest: [-4,-30], elbow: [-7,-37], hand: [-2,-46],
  rear: [5,-28], frontFoot: [15,-2], backFoot: [-12,-2], turn: 0.57, look: -0.18,
}
const finish: Pose = { ...cut, hip: [5,-10], chest: [12,-21], hand: [25,-20], elbow: [16,-18], turn: -0.34 }
const recover: Pose = { ...guard, root: 8, frontFoot: [9,-2], backFoot: [-12,-2] }

export default makeBlade({
  id: 'sunsteel-combo', name: 'Sunsteel Combo', category: 'Holy',
  description: 'A descending cut and rising backhand set up a heavy overhead strike that scatters radiant splinters.',
  seed: 561098, frames: 138, poster: 80, palette: ['#352116','#805027','#c58636','#f6c45f','#ffe49a','#fffdf0'],
  style: 'combo', length: 36,
  keys: [[0,guard,-0.65],[0.3,guard,-0.65],[0.76,coil,-2.62,{step:[5,3],cadence:15}],
    [0.99,cut,0.12,{step:[4,0]}],[1.13,cut,0.46],[1.36,low,1.55],
    [1.61,rise,-0.15,{step:[0,4]}],[1.79,rise,-0.56],[2.25,high,-2.32,{cadence:15}],
    [2.54,finish,0.10],[2.72,finish,0.34],[3.47,recover,-0.69,{step:[4,2]}],[4.3,recover,-0.75]],
  cuts: [{start:0.76,hit:0.99,end:1.13,stop:0.08,power:0.77},
    {start:1.36,hit:1.61,end:1.79,stop:0.10,power:0.91},
    {start:2.25,hit:2.54,end:2.72,stop:0.17,power:1.19}],
})
