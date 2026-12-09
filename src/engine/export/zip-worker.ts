import { zip } from './zip.ts'

self.onmessage = (event: MessageEvent<Parameters<typeof zip>[0]>) => {
  void zip(event.data).then(blob => self.postMessage({ blob }), error => self.postMessage({ error:String(error) }))
}
