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
    { x: -4, y: -8, height: 58, width: 18, curl: 19 },
    { x: 6, y: -12, height: 39, width: 11, curl: -16 },
    { x: -12, y: -16, height: 29, width: 8, curl: 14 },
    { x: 6, y: -23, height: 24, width: 4, curl: -12 },
  ], 145, 12, 24),
} satisfies AuthoredEffect
