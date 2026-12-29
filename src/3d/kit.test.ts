import { expect, test } from 'bun:test'
import { Spring } from './kit'

test('a spring settles on its goal without passing it, and keeps its speed when the goal moves', () => {
    const s = new Spring(0, 9)
    let steps = 0, top = 0
    while (s.step(1, 1 / 60) && steps++ < 300) top = Math.max(top, s.at)
    expect(s.at).toBe(1)
    expect(top).toBeLessThanOrEqual(1)
    expect(steps).toBeLessThan(90) // 1.5 s

    const scroll = new Spring(0, 9)
    for (let i = 0; i < 12; i++) scroll.step(0.2, 1 / 60)
    const before = scroll.speed
    scroll.step(0.4, 1 / 600)
    expect(Math.abs(scroll.speed - before)).toBeLessThan(0.05)
})
