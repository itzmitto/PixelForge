import { guard, makeBlade } from '../../blade-choreography.ts'
import type { Pose } from '../../combat-actor.ts'
const back:Pose={...guard,root:-29,hip:[-3,-15],chest:[-6,-30],elbow:[-8,-30],hand:[-12,-33],rear:[7,-25],turn:.44,frontFoot:[10,-2],backFoot:[-10,-2]}
const down:Pose={...guard,root:0,hip:[3,-14],chest:[8,-26],elbow:[17,-21],hand:[21,-22],rear:[-8,-19],turn:-.32,frontFoot:[15,-2],backFoot:[-12,-2]}
const low:Pose={...down,root:2,hip:[-1,-12],chest:[-3,-26],elbow:[-8,-24],hand:[-6,-33],rear:[10,-17],turn:.1}
const up:Pose={...down,root:5,hip:[2,-16],chest:[8,-31],elbow:[13,-33],hand:[22,-35],rear:[19,-26],turn:-.75,rearDepth:5}
const spec={id:'tempest-crosscut',name:'Tempest Crosscut',category:'Wind',description:'A descending sword cut reverses into a rising slice as the off-hand blade leaves a second wind trail.',seed:62217,frames:102,poster:39,palette:['#1b303a','#246f78','#42afae','#8de7d3','#cbfff2','#f4fffa'],style:'crosscut',length:38,keys:[[0,guard,-.8],[.32,guard,-.8],[.70,back,-2.6,{step:[5,3],cadence:15}],[.90,down,.14,{step:[4,0]}],[1.05,down,.40],[1.23,low,.80],[1.47,up,-.12],[1.62,up,-.48],[2.25,{...guard,root:5},-.8],[3.4,{...guard,root:5},-.8]],cuts:[{start:.70,hit:.90,end:1.05,stop:.08,power:.75},{start:1.23,hit:1.47,end:1.62,stop:.11,power:1}]} as const
export default makeBlade(spec)
