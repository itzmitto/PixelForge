import { clip, crouch, pose, ready, settle, step } from './poses.ts'

export const drawn = pose({ hip: [-3,-15],chest: [-4,-28],elbow: [-8,-26],hand: [-4,-39],rear: [-9,-23],turn: 0.54, look: -0.12 })
export const extended = pose({ hip: [3,-14],chest: [9,-26],elbow: [12,-22],hand: [23,-24],rear: [3,-19],turn: -0.43,frontFoot: [13,-2],backFoot: [-9,-2] })
export const aim = pose({ chest: [3,-30],elbow: [8,-30],hand: [20,-29],rear: [0,-27],rearDepth: 6,turn: -0.53 })
export const chant = pose({ ...crouch, hip: [-2,-14],chest: [-3,-27],elbow: [8,-33],hand: [7,-43],rear: [-6,-37],rearDepth: 5,look: -0.36 })
export const gather = pose({ chest: [-2,-29],elbow: [7,-23],hand: [10,-31],rear: [4,-29],rearDepth: 6,look: 0.2 })

export const offense = {
  sword: clip('Sword Attack', 1.08, [[0,ready],[0.38,drawn],[0.52,extended,settle],[0.7,{ ...extended,hand: [19,-16] }],[1,ready]], [{time:0.48,type:'release'},{time:0.52,type:'hit'},{time:0.7,type:'recovery'}]),
  heavy: clip('Heavy Attack', 1.55, [[0,ready],[0.42,chant],[0.59,{ ...extended,hand: [13,-13],chest: [9,-22] },settle],[0.77,crouch],[1,ready]], [{time:0.54,type:'release'},{time:0.59,type:'hit'},{time:0.77,type:'recovery'}]),
  thrust: clip('Thrusting Attack', 1.04, [[0,ready],[0.37,pose({ ...drawn,hand: [-1,-23],elbow: [-10,-24] })],[0.53,{ ...extended,root: 7 },step(4,0)],[0.66,{ ...extended,root: 7 }],[1,ready]], [{time:0.49,type:'release'},{time:0.53,type:'hit'},{time:0.66,type:'recovery'}]),
  dual: clip('Dual-wield Attack', 1.34, [[0,ready],[0.23,drawn],[0.39,extended,settle],[0.52,pose({ ...crouch, rear: [13,-34],rearDepth: 7 })],[0.64,pose({ ...extended, rear: [22,-25],rearDepth: 7, hand: [7,-17] }),settle],[1,ready]], [{time:0.39,type:'hit'},{time:0.64,type:'hit'},{time:0.7,type:'recovery'}]),
  bow: clip('Bow Attack', 1.46, [[0,ready],[0.36,aim],[0.59,pose({ ...aim,rear: [-5,-29] })],[0.64,pose({ ...aim,rear: [-10,-30] }),settle],[1,ready]], [{time:0.59,type:'release'},{time:0.73,type:'hit'},{time:0.78,type:'recovery'}]),
  staff: clip('Staff Casting', 1.58, [[0,ready],[0.26,gather],[0.49,chant],[0.61,aim,settle],[0.78,extended],[1,ready]], [{time:0.49,type:'cast'},{time:0.61,type:'release'},{time:0.81,type:'recovery'}]),
  onehand: clip('One-handed Casting', 1.28, [[0,ready],[0.3,gather],[0.47,drawn],[0.56,aim,settle],[0.76,extended],[1,ready]], [{time:0.3,type:'cast'},{time:0.56,type:'release'},{time:0.76,type:'recovery'}]),
  twohand: clip('Two-handed Casting', 1.61, [[0,ready],[0.32,gather],[0.54,chant],[0.68,pose({ ...aim,rear: [17,-26],rearDepth: 7 }),settle],[0.83,crouch],[1,ready]], [{time:0.32,type:'cast'},{time:0.68,type:'release'},{time:0.83,type:'recovery'}]),
}
