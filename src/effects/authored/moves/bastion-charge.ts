import { makeMove, stance } from '../../move-stage.ts'
import type { Pose } from '../../combat-actor.ts'

const brace: Pose = {
  ...stance, hip:[-3,-13], chest:[-2,-26], elbow:[7,-26], hand:[14,-25], rear:[-6,-24],
  frontFoot:[9,-2], backFoot:[-8,-2], turn:0.19, look:-0.14,
}
const launch: Pose = { ...brace, root:-52, hip:[2,-12], chest:[9,-23], hand:[18,-24],
  frontFoot:[15,-9], backFoot:[-23,-2], turn:-0.18 }
const stride: Pose = { ...launch, root:-31, hip:[0,-16], chest:[8,-28], rear:[-7,-23],
  frontFoot:[13,-2], backFoot:[-8,-8], look:0 }
const pass: Pose = { ...stride, root:-13, hip:[1,-13], chest:[10,-24], hand:[19,-24],
  frontFoot:[-5,-2], backFoot:[14,-2], turn:-0.38, hipTurn:0.31 }
const bash: Pose = { ...pass, root:18, hip:[5,-12], chest:[11,-24], hand:[21,-23],
  frontFoot:[17,-2], backFoot:[-17,-2], look:0.08 }
const rebound: Pose = { ...bash, root:12, hip:[2,-12], chest:[8,-23], hand:[18,-23],
  frontFoot:[23,-2], backFoot:[-11,-2] }
const recover: Pose = { ...stance, root:2, frontFoot:[13,-2], backFoot:[-7,-2] }

export default makeMove({
  id:'bastion-charge', name:'Bastion Charge',
  description:'Brace behind a plated shield, sprint through two planted strides and drive the dummy back with a shield bash.',
  frames:96, poster:46, seed:18362, palette:['#263041','#526a88','#769fbd','#a9dcf1','#e0f6ff','#fff9ec'],
  kind:'shield', stop:0.14, hits:[1.30],
  keys:[[0,stance],[0.46,brace,{cadence:15}],[0.63,brace],
    [0.83,launch,{curve:'accelerate'}],[0.99,stride,{curve:'linear'}],[1.12,pass,{curve:'linear',step:[0,5]}],
    [1.30,bash,{curve:'decelerate',step:[4,0]}],[1.47,bash],[1.61,rebound],[2.28,recover,{step:[4,3]}],[3.1,recover]],
})
