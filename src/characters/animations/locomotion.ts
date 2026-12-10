import type { Pose } from '../../effects/combat-actor.ts'
import { clip, crouch, lift, pose, ready, settle, step } from './poses.ts'

const idle = pose({ hip:[0,-19],chest:[0,-32],frontFoot:[5,-2],backFoot:[-5,-2],elbow:[4,-23],hand:[6,-17],rear:[-5,-18],look:-.08 })
function gait(name: string, duration: number, stride: number, lean: number, flight: number) {
  function gaitPose(dir: number, swing: -1 | 0 | 1) {
    const passing = swing!==0
    const bob = passing ? flight*.62 : 0
    const foot = (side: -1 | 1): Pose['hand'] =>
      [passing ? side*swing*stride*.08 : side*dir*stride,-2-bob-(side===swing ? 4.5+flight*.72 : 0)]
    return pose({
      chest:[lean,-31-bob],hip:[lean*.22,-18-bob],elbow:[6-dir*5,-24-bob],hand:[8-dir*9,-21-bob],
      rear:[-5+dir*11,-22-bob],turn:dir*.17,hipTurn:-dir*.24,look:lean*-.012,
      frontFoot:foot(1),backFoot:foot(-1),
    })
  }
  return clip(name,duration,[[0,gaitPose(1,0)],[.25,gaitPose(0,-1),step(0,1.3)],
    [.5,gaitPose(-1,0)],[.75,gaitPose(0,1),step(1.3,0)],[1,gaitPose(1,0)]],
    [{ time:0,type:'footstep' },{ time:.5,type:'footstep' }],true)
}

export const locomotion = {
  idle: clip('Idle', 1.8, [[0,idle],[0.34,{ ...idle, look: 0.13,rear: [-6,-20] }],[0.67,{ ...idle,hip: [0,-18],chest: [0,-31] }],[1,idle]], [], true),
  combatIdle: clip('Combat Idle', 1.35, [[0,ready],[0.26,pose({ hip: [-1,-15], chest: [1,-27],hand: [14,-23] })],[0.72,pose({ hip: [1,-15],chest: [2,-29], turn: -0.14 })],[1,ready]], [], true),
  breathing: clip('Breathing', 2.45, [[0,idle],[0.39,pose({ ...idle, hip: [0,-18], chest: [-1,-33],rear: [-8,-22],hand: [6,-20],look: -0.2 })],[0.53,pose({ ...idle, chest: [-1,-31],hip: [0,-18] })],[1,idle]], [], true),
  walking: gait('Walking', 1.1, 7, 2, 1),
  running: gait('Running', 0.69, 10, 6, 4),
  sprinting: gait('Sprinting', 0.52, 13, 9, 7),
  crouching: clip('Crouching', 1.54, [[0,ready],[0.25,crouch],[0.66,{ ...crouch,look: -0.15, hand: [17,-23] }],[1,ready]], [{time:0.66,type:'recovery'}]),
  jumping: clip('Jumping', 1.42, [[0,ready],[0.18,crouch],[0.43,lift(pose({ hand: [15,-35],rear: [-11,-29],frontFoot: [9,-9],backFoot: [-7,-2] }),22)],[0.62,lift(ready,16)],[0.82,crouch,settle],[1,ready]], [{time:0.82,type:'footstep'},{time:0.84,type:'recovery'}]),
  falling: clip('Falling', 1.15, [[0,lift(pose({ hand: [14,-37],rear: [-11,-32] }),32)],[0.4,lift(pose({ frontFoot: [8,-6],backFoot: [-10,-9] }),15)],[0.65,crouch,settle],[1,ready]], [{time:0.65,type:'footstep'}]),
  landing: clip('Landing', 0.9, [[0,lift(ready,9)],[0.2,pose({ ...crouch,hip: [0,-8],chest: [8,-19],hand: [15,-16],rear: [-8,-15] }),settle],[0.49,crouch],[1,ready]], [{time:0.2,type:'footstep'},{time:0.49,type:'recovery'}]),
  turning: clip('Turning', 1.31, [[0,ready],[0.27,pose({ turn: -0.98,hipTurn: -0.7,look: 0.35,frontFoot: [0,-3],backFoot: [-5,-2] }),step(4,0)],[0.61,pose({ turn: 1.1,hipTurn: 0.7,look: -0.24,frontFoot: [-3,-2],backFoot: [7,-2] }),step(0,4)],[1,ready,step(4,0)]], [{time:0.61,type:'footstep'}]),
}
