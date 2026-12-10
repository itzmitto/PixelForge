interface ClipRange { first:number; count:number; poster:number }
interface SpriteFrame { x:number; y:number; w:number; h:number; end:number }
interface Sprite {
  image: ImageBitmap | HTMLImageElement
  frames: readonly SpriteFrame[]
  duration: number
  poster: number
  clips?: ReadonlyMap<string,Sprite>
}

type Entry = { refs: number; bytes: number; request: Promise<Sprite>; sprite?: Sprite; expires?: number; priority: number; controller: AbortController }
const assets = new Map<string,Entry>()
const jobs: { entry: Entry; start: () => void }[] = []
let pending = 0
let memory = 0
const maxBytes = 32 * 1024 * 1024
const idleEntries = 48

function drain() {
  while (pending < 4 && jobs.length) {
    jobs.sort((a,b) => b.entry.priority-a.entry.priority)
    if (pending >= 3 && jobs[0].entry.priority < 4) break
    jobs.shift()!.start()
  }
}

function queued<T>(entry: Entry, job: () => Promise<T>) {
  return new Promise<T>((resolve,reject) => {
    const start = () => {
      entry.controller.signal.removeEventListener('abort',cancel)
      pending++
      void Promise.resolve().then(job).then(resolve,reject).finally(() => { pending--; drain() })
    }
    function cancel() {
      const index = jobs.findIndex(job => job.entry === entry)
      if (index >= 0) jobs.splice(index,1)
      reject(entry.controller.signal.reason)
    }
    jobs.push({ entry, start })
    entry.controller.signal.addEventListener('abort',cancel,{once:true})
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

async function load(path: string, signal: AbortSignal): Promise<Sprite> {
  const base=new URL(path,document.baseURI).href
  const responses=await Promise.all([fetch(base+'.json',{signal}),fetch(base+'.png',{signal})])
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
  const clips = new Map<string,Sprite>()
  for (const [key,entry] of Object.entries(metadata.meta?.clips ?? {})) {
    const { first,count,poster } = (entry ?? {}) as Partial<ClipRange>
    if (typeof first!=='number' || typeof count!=='number' || typeof poster!=='number' || ![first,count,poster].every(Number.isInteger) ||
        first<0 || count<1 || first+count>frames.length || poster<0 || poster>=count) continue
    const offset=frames[first-1]?.end ?? 0
    const range=frames.slice(first,first+count).map(frame => ({ ...frame,end:frame.end-offset }))
    clips.set(key,{ image,frames:range,duration:range.at(-1)!.end,poster })
  }
  return {image,frames,duration:end,poster:Number.isInteger(poster)&&poster>=0&&poster<frames.length?poster:0,clips}
}

export function previewStats() { return { bytes: memory, entries: assets.size, queued: jobs.length } }
export function getPreview(path: string) { return assets.get(path)?.sprite }

export function acquirePreview(path: string, priority = 0) {
  let entry=assets.get(path)
  if (entry && (entry.controller.signal.aborted || entry.expires && (entry.expires<=Date.now() || priority>=4) && !entry.refs)) {
    remove(path,entry)
    entry=undefined
  }
  if (!entry) {
    const controller = new AbortController()
    const asset: Entry = { refs: 0, bytes: 0, priority, controller, request: Promise.resolve(undefined!) }
    asset.request=queued(asset,() => {
      controller.signal.throwIfAborted()
      return load(path,controller.signal)
    }).then(sprite=>{
      if (controller.signal.aborted) {
        if (!(sprite.image instanceof HTMLImageElement)) sprite.image.close()
        controller.signal.throwIfAborted()
      }
      asset.sprite=sprite
      asset.bytes=sprite.image.width*sprite.image.height*4
      memory+=asset.bytes
      evict()
      return sprite
    }).catch(error=>{
      if (assets.get(path)===asset) {
        if (!asset.refs) assets.delete(path)
        else asset.expires=Date.now()+15000
      }
      evict()
      throw error
    })
    entry=asset
  }
  const asset=entry
  assets.delete(path)
  assets.set(path,asset)
  asset.refs++
  asset.priority = Math.max(asset.priority,priority)
  queueMicrotask(drain)
  let released = false
  return {
    ready:asset.request,
    release() {
      if (released) return
      released = true
      asset.refs--
      if (!asset.refs && !asset.sprite && !asset.expires) asset.controller.abort()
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
