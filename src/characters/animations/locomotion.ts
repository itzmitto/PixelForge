import { clip, crouch, lift, pose, ready, settle, step } from './poses.ts'

const idle = pose({ frontFoot: [6,-2], backFoot: [-6,-2], hand: [6,-18], rear: [-6,-19], look: -0.08 })
function gait(name: string, duration: number, stride: number, lean: number, flight: number) {
  function gaitPose(dir: number, contact: boolean, height: number) {
    return lift(pose({
      root: 0, chest: [lean,-29], hip: [lean * 0.26,-16], elbow: [7-dir*5,-24], hand: [10-dir*10,-22],
      rear: [-5+dir*11,-23], turn: dir * 0.19, hipTurn: -dir*0.26,
      frontFoot: [dir*stride,-2 - (contact || dir > 0 ? 0 : 5)], backFoot: [-dir*stride,-2 - (contact || dir < 0 ? 0 : 5)],
    }), height)
  }
  return clip(name, duration, [[0,gaitPose(1,true,0)],[0.25,gaitPose(0,false,flight),step(0,4)],
    [0.5,gaitPose(-1,true,0),step(0,2)],[0.75,gaitPose(0,false,flight),step(4,0)],[1,gaitPose(1,true,0),step(2,0)]],
    [{ time: 0, type: 'footstep' },{ time: 0.5, type: 'footstep' }], true)
}

export const locomotion = {
  idle: clip('Idle', 1.8, [[0,idle],[0.34,{ ...idle, look: 0.13,rear: [-6,-20] }],[0.67,{ ...idle,hip: [0,-16],chest: [0,-28] }],[1,idle]], [], true),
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
