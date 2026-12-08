import type { AuthoredEffect } from '../../catalog.ts'
import { spiritFlame, spiritPalette } from '../../blue-fire.ts'

export default {
  id: 'blue-fire',
  name: 'Blue Fire',
  category: 'Fire',
  tags: ['Character Effects'],
  description: 'A hovering spirit flame with curling cobalt tongues, cyan light and drifting magical smoke.',
  size: [128, 128],
  origin: [64, 106],
  seed: 145,
  span: 1,
  frames: 90,
  poster: 31,
  loop: true,
  palette: spiritPalette,
  program: spiritFlame([
    { x: -3, y: -7, height: 57, width: 15, curl: 16 },
    { x: 8, y: -8, height: 36, width: 11, curl: -14 },
    { x: -12, y: -11, height: 30, width: 8, curl: 12 },
  ], 145, 12, 24),
} satisfies AuthoredEffect
