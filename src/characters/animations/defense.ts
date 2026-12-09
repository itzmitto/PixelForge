import { clip, crouch, lift, pose, ready, settle, step } from './poses.ts'

const block = pose({ ...crouch,chest: [-2,-24],elbow: [4,-18],hand: [12,-30],rear: [12,-23],rearDepth: 6, turn: -0.35 })
const stumble = pose({ root: -10,hip: [-4,-12],chest: [-11,-25],elbow: [-11,-21],hand: [3,-19],rear: [-14,-30],frontFoot: [10,-3],backFoot: [-10,-2],look: -0.3 })
export const prone = pose({ ...crouch, root: -17,hip: [-1,-6],chest: [-1,-19], elbow: [-3,-18],hand: [4,-17],rear: [-3,-17],frontFoot: [0,-3],backFoot: [-4,-2],roll: -1.53 })
export const defense = {
  blocking: clip('Blocking', 1.18, [[0,ready],[0.3,block],[0.46,{ ...block, root: -3, hip: [-4,-10],chest: [-4,-23] },settle],[0.77,block],[1,ready]], [{time:0.46,type:'hit'},{time:0.77,type:'recovery'}]),
  parrying: clip('Parrying', 0.84, [[0,ready],[0.22,block],[0.35,pose({ hand: [14,-38],elbow: [8,-29],turn: -0.5,chest: [3,-30],rear: [-8,-16] }),settle],[0.65,block],[1,ready]], [{time:0.35,type:'hit'},{time:0.65,type:'recovery'}]),
  dodging: clip('Dodging', 0.97, [[0,ready],[0.24,crouch],[0.45,pose({ ...crouch, root: -19,chest: [-8,-22],hand: [3,-19] }),step(0,2)],[0.72,pose({ ...crouch,root: -24 }),step(5,0)],[1,ready,step(1,2)]], [{time:0.72,type:'footstep'}]),
  rolling: clip('Rolling', 1.23, [[0,ready],[0.19,crouch],[0.42,lift(pose({ ...crouch, root: 10, roll: 1.6, hand: [1,-16],rear: [0,-14],frontFoot: [2,-7],backFoot: [-2,-8] }),7)],[0.59,lift(pose({ ...crouch,root: 26,roll: 4.7,hand: [2,-15],frontFoot: [3,-8],backFoot: [-3,-8] }),6)],[0.78,pose({ ...crouch,root: 31,roll: 6.283 })],[1,pose({ root: 31,roll: 6.283 })]], [{time:0.78,type:'footstep'},{time:0.79,type:'recovery'}]),
  dashing: clip('Dashing', 0.93, [[0,ready],[0.28,crouch],[0.49,lift(pose({ root: 29,hip: [2,-14],chest: [10,-25],hand: [13,-20],rear: [-10,-20],frontFoot: [11,-6],backFoot: [-8,-2] }),3),settle],[0.7,pose({ ...crouch,root: 37 }),step(4,0)],[1,pose({ root: 37 })]], [{time:0.7,type:'footstep'}]),
  backstep: clip('Backstepping', 0.87, [[0,ready],[0.22,block],[0.45,lift({ ...stumble,root: -17 },5),settle],[0.71,{ ...block,root: -23 },step(0,4)],[1,{ ...ready,root: -25 }]], [{time:0.71,type:'footstep'},{time:0.71,type:'recovery'}]),
  damage: clip('Taking Damage', 0.83, [[0,ready],[0.18,{ ...stumble,root: -3 },settle],[0.44,{ ...crouch,root: -3 }],[1,ready]], [{time:0.18,type:'hit'},{time:0.44,type:'recovery'}]),
  staggering: clip('Staggering', 1.5, [[0,ready],[0.16,stumble,settle],[0.4,pose({ ...crouch,root: -15,frontFoot: [5,-5],rear: [-13,-32] }),step(6,0)],[0.61,{ ...stumble,root: -22 },step(0,5)],[1,{ ...ready,root: -21 }]], [{time:0.16,type:'hit'},{time:0.61,type:'footstep'},{time:0.68,type:'recovery'}]),
  knockback: clip('Knockback', 1.28, [[0,ready],[0.19,stumble],[0.38,lift({ ...stumble,root: -32,roll: -0.42 },12),settle],[0.66,{ ...crouch,root: -42 },step(1,1)],[1,{ ...ready,root: -43 }]], [{time:0.19,type:'hit'},{time:0.66,type:'footstep'}]),
  knockdown: clip('Knockdown', 1.36, [[0,ready],[0.21,stumble],[0.43,lift({ ...crouch,root: -15,roll: -0.91 },7)],[0.69,prone,settle],[1,prone]], [{time:0.21,type:'hit'},{time:0.69,type:'footstep'}]),
  getup: clip('Getting Up', 1.46, [[0,prone],[0.32,{ ...crouch,root: -12,roll: -0.63,hand: [14,-10] }],[0.65,{ ...crouch,root: -8 }],[1,{ ...ready,root: -5 }]], [{time:0.65,type:'recovery'}]),
  death: clip('Death', 2.22, [[0,ready],[0.2,stumble],[0.51,{ ...prone,root: -13,roll: -1.17 }],[0.69,{ ...prone,root: -20,look: 0.38 },settle],[1,{ ...prone,root: -20,look: 0.38 }]], [{time:0.2,type:'hit'},{time:0.69,type:'footstep'}]),
  victory: clip('Victory', 2.1, [[0,ready],[0.19,crouch],[0.43,lift(pose({ hand: [4,-48],elbow: [1,-38],rear: [-6,-28],look: -0.29 }),5)],[0.59,pose({ hand: [4,-47],elbow: [2,-38],rear: [-7,-28] }),settle],[0.81,pose({ hand: [6,-45],elbow: [0,-37],look: 0.1 })],[1,ready]], [{time:0.59,type:'footstep'},{time:0.81,type:'recovery'}]),
}
