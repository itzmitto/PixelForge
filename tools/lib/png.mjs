import { crc32, deflateSync } from 'node:zlib'

function packet(name, payload) {
  const result = Buffer.alloc(payload.length + 12)

  result.writeUInt32BE(payload.length, 0)
  result.write(name, 4, 4, 'ascii')
  result.set(payload, 8)

  const checksum = crc32(
    result.subarray(4, payload.length + 8)
  )

  result.writeUInt32BE(checksum, payload.length + 8)

  return result
}

export function encodePNG(width, height, rgba) {
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new Error('Invalid PNG dimensions')
  }

  const rowLength = width * 4

  if (rgba.length !== rowLength * height) {
    throw new Error('Invalid RGBA buffer length')
  }

  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 6

  const scanlines = Buffer.alloc(
    (rowLength + 1) * height
  )

  for (let y = 0; y < height; y++) {
    const start = y * rowLength
    const destination = y * (rowLength + 1)

    scanlines[destination] = 0

    scanlines.set(
      rgba.subarray(start, start + rowLength),
      destination + 1
    )
  }

  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    packet('IHDR', header),
    packet('IDAT', deflateSync(scanlines)),
    packet('IEND', Buffer.alloc(0)),
  ])
}
