interface SpriteFrame { x:number; y:number; w:number; h:number; end:number }
interface Sprite {
  image: ImageBitmap | HTMLImageElement
  frames: readonly SpriteFrame[]
  duration: number
  poster: number
}

type Entry = { refs: number; bytes: number; request: Promise<Sprite>; sprite?: Sprite; expires?: number }
const assets = new Map<string,Entry>()
const jobs: (()=>void)[] = []
let pending = 0
let memory = 0
const maxBytes = 32 * 1024 * 1024
const idleEntries = 48

function drain() {
  while (pending < 3 && jobs.length) jobs.shift()!()
}

function queued<T>(job: () => Promise<T>) {
  return new Promise<T>((resolve,reject)=>{
    jobs.push(()=>{
      pending++
      void Promise.resolve().then(job).then(resolve,reject).finally(()=>{pending--;drain()})
    })
    queueMicrotask(drain)
  })
}

function remove(key: string, entry: Entry) {
  if (entry.sprite?.image instanceof HTMLImageElement) entry.sprite.image.removeAttribute('src')
  else entry.sprite?.image.close()
  memory -= entry.bytes
  assets.delete(key)
}

function evict() {
  for (const [key,entry] of assets) {
    if (memory <= maxBytes && assets.size <= idleEntries) break
    if (!entry.refs && (entry.sprite || entry.expires)) remove(key,entry)
  }
}

async function load(path: string): Promise<Sprite> {
  const base=new URL(path,document.baseURI).href
  const responses=await Promise.all([fetch(base+'.json'),fetch(base+'.png')])
  if (responses.some(response=>!response.ok)) throw new Error('Preview unavailable')
  const [metadata,png]=await Promise.all([responses[0].json(),responses[1].blob()])
  if (!Array.isArray(metadata.frames)||!metadata.frames.length||metadata.frames.length>144) throw new Error('Invalid preview frames')
  let end=0
  const frames: SpriteFrame[]=metadata.frames.map((cell: {frame: SpriteFrame; duration: number})=>{
    const {x,y,w,h}=cell.frame
    if (![x,y,w,h,cell.duration].every(Number.isInteger)||x<0||y<0||w<1||h<1||cell.duration<1) throw new Error('Invalid preview rectangle')
    end+=cell.duration
    return {x,y,w,h,end}
  })
  let image: ImageBitmap | HTMLImageElement
  if (typeof createImageBitmap==='function') image=await createImageBitmap(png)
  else {
    const object=URL.createObjectURL(png)
    const element=new Image()
    try { element.src=object;await element.decode();image=element }
    finally { URL.revokeObjectURL(object) }
  }
  if (frames.some(frame=>frame.x+frame.w>image.width||frame.y+frame.h>image.height)) {
    if (!(image instanceof HTMLImageElement)) image.close()
    throw new Error('Preview frame exceeds the image')
  }
  const poster=metadata.meta?.poster
  return {image,frames,duration:end,poster:Number.isInteger(poster)&&poster>=0&&poster<frames.length?poster:0}
}

export function acquirePreview(path: string) {
  let entry=assets.get(path)
  if (entry?.expires && entry.expires<=Date.now() && !entry.refs) {
    remove(path,entry)
    entry=undefined
  }
  if (!entry) {
    const asset: Entry={refs:0,bytes:0,request:queued(()=>{
      if (!asset.refs) throw new Error('Preview moved out of range')
      return load(path)
    })}
    asset.request=asset.request.then(sprite=>{
      asset.sprite=sprite
      asset.bytes=sprite.image.width*sprite.image.height*4
      memory+=asset.bytes
      evict()
      return sprite
    },error=>{
      if (!asset.refs) assets.delete(path)
      else asset.expires=Date.now()+15000
      evict()
      throw error
    })
    entry=asset
  }
  const asset=entry
  assets.delete(path)
  assets.set(path,asset)
  asset.refs++
  return {
    ready:asset.request,
    release() {
      asset.refs--
      evict()
    },
  }
}

export function spriteFrameAt(elapsed: number, sprite: Sprite) {
  const time=elapsed%sprite.duration
  let lo=0, hi=sprite.frames.length-1
  while (lo<hi) {
    const mid=(lo+hi)>>1
    if (time<sprite.frames[mid].end) hi=mid
    else lo=mid+1
  }
  return lo
}
