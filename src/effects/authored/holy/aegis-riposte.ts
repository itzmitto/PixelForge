import { guard, makeBlade } from '../../blade-choreography.ts'
import type { Pose } from '../../combat-actor.ts'
const block:Pose={...guard,root:-41,hip:[-2,-15],chest:[-4,-27],elbow:[8,-32],hand:[15,-32],rear:[5,-24],frontFoot:[11,-2],backFoot:[-10,-2]}
const coil:Pose={...block,root:-35,hand:[-5,-25],elbow:[-11,-23],chest:[-4,-30]}
const thrust:Pose={...guard,root:1,hip:[4,-14],chest:[9,-26],elbow:[15,-24],hand:[21,-24],rear:[-10,-22],frontFoot:[15,-2],backFoot:[-12,-2]}
const spec={id:'aegis-riposte',name:'Aegis Riposte',category:'Holy',description:'Intercept a hostile bolt with a raised blade, then step in with a radiant counter thrust.',seed:85127,frames:102,poster:44,palette:['#362331','#785337','#cb8c49','#f8c46b','#fff1ab','#fffdf1'],style:'riposte',length:38,keys:[[0,guard,-.8],[.45,block,-1.4],[.74,block,.12],[.84,block,.13],[1.04,coil,-.06],[1.13,coil,-.06],[1.29,thrust,0],[1.52,thrust,.12],[2.25,{...guard,root:1},-.8],[3.4,{...guard,root:1},-.8]],cuts:[{start:.66,hit:.84,end:.86,stop:.10,power:.65},{start:1.13,hit:1.29,end:1.36,stop:.13,power:1}]} as const
export const aegisRipostePreview=makeBlade(spec,true)
export default makeBlade(spec,false)
