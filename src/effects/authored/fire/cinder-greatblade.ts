import { guard, makeBlade } from '../../blade-choreography.ts'
import type { Pose } from '../../combat-actor.ts'
const wind:Pose={...guard,root:-31,hip:[-4,-15],chest:[-7,-29],elbow:[-8,-34],hand:[-11,-39],rear:[3,-30],frontFoot:[11,-2],backFoot:[-12,-2]}
const raise:Pose={...wind,root:-17,hip:[0,-17],chest:[2,-31],elbow:[8,-37],hand:[15,-43],rear:[8,-34]}
const slam:Pose={...guard,root:3,hip:[5,-10],chest:[12,-22],elbow:[17,-19],hand:[21,-15],rear:[11,-19],frontFoot:[16,-2],backFoot:[-14,-2]}
const spec={id:'cinder-greatblade',name:'Cinder Greatblade',category:'Fire',description:'A slow greatsword wind-up erupts into a brutal descending cut, igniting a line of fire on the ground.',seed:981427,frames:114,poster:48,palette:['#341b23','#862c2e','#d9572b','#ff9c40','#ffe39b','#fffbed'],style:'cleaver',length:49,keys:[[0,guard,-.85],[.35,guard,-.85],[.94,wind,-2.5],[1.18,raise,-1.35],[1.40,slam,.33],[1.66,slam,.33],[2.32,{...guard,root:3},-.4],[3.8,{...guard,root:3},-.8]],cuts:[{start:1.10,hit:1.40,end:1.50,stop:.17,power:1.12}]} as const
export const cinderGreatbladePreview=makeBlade(spec,true)
export default makeBlade(spec,false)
