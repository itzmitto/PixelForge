type Entry = { name: string; data: Blob }
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n
})

export async function zip(entries: readonly Entry[],signal?: AbortSignal) {
  const chunks: BlobPart[] = [], directory: Uint8Array<ArrayBuffer>[] = []
  const encoder = new TextEncoder()
  let offset = 0, directorySize = 0
  if (entries.length > 65535) throw new RangeError('Too many files for a ZIP archive')
  for (const { name, data } of entries) {
    signal?.throwIfAborted()
    const filename = encoder.encode(name), length = data.size
    if (filename.length > 65535 || offset + length + filename.length + 30 > 0xffffffff) throw new RangeError('ZIP exceeds the classic ZIP size limit')
    let crc = 0xffffffff
    for (const byte of new Uint8Array(await data.arrayBuffer())) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8)
    crc = (crc ^ 0xffffffff) >>> 0
    const local = new Uint8Array(30 + filename.length), index = new Uint8Array(46 + filename.length)
    const a = new DataView(local.buffer), b = new DataView(index.buffer)
    a.setUint32(0, 0x04034b50, true)
    a.setUint16(4, 20, true); a.setUint16(6, 0x800, true); a.setUint16(12, 0x21, true)
    a.setUint32(14, crc, true); a.setUint32(18, length, true); a.setUint32(22, length, true)
    a.setUint16(26, filename.length, true); local.set(filename, 30)
    b.setUint32(0, 0x02014b50, true)
    b.setUint16(4, 20, true); b.setUint16(6, 20, true); b.setUint16(8, 0x800, true); b.setUint16(14, 0x21, true)
    b.setUint32(16, crc, true); b.setUint32(20, length, true); b.setUint32(24, length, true)
    b.setUint16(28, filename.length, true); b.setUint32(42, offset, true); index.set(filename, 46)
    chunks.push(local, data); directory.push(index)
    offset += local.length + length
    directorySize += index.length
  }
  if (offset+directorySize+22 > 0xffffffff) throw new RangeError('ZIP exceeds the classic ZIP size limit')
  signal?.throwIfAborted()
  const end = new Uint8Array(22), record = new DataView(end.buffer)
  record.setUint32(0, 0x06054b50, true)
  record.setUint16(8, entries.length, true); record.setUint16(10, entries.length, true)
  record.setUint32(12, directorySize, true); record.setUint32(16, offset, true)
  return new Blob([...chunks, ...directory, end], { type:'application/zip' })
}
