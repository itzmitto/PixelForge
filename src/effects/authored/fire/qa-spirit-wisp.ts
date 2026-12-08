import type { AuthoredEffect } from '../../catalog.ts'

export default {
  id: 'qa-spirit-wisp',
  name: 'Qa Spirit Wisp',
  category: 'Fire',
  tags: [],
  description: 'An evolving field of energy.',
  size: [64, 64],
  origin: [32, 32],
  seed: 17,
  span: 1,
  frames: 90,
  poster: 22,
  loop: true,
  palette: ['#161438', '#392b75', '#6a4ed1', '#a97df2', '#e4b7ff', '#fff7ff'],
  program: {
    draw(p, phase, layer, colors) {
      if (layer === 'back') return
      const radius = 11 + 4 * Math.sin(Math.PI * 2 * phase)
      p.polygon([[0, -radius], [radius, 0], [0, radius], [-radius, 0]], colors[2])
      p.line([0, -radius / 2], [0, radius / 2], colors[5])
      p.glow(0, 0, radius, radius, [100, 54, 255], 0.22)
    },
  },
} satisfies AuthoredEffect
