import { describe, expect, it } from 'vitest'
import { createSeededRandom } from '../src/game/engine/random'
import { createScenario, scenarioFingerprint } from '../src/game/engine/scenario'

describe('种子随机数', () => {
  it('相同种子产生相同序列', () => {
    const first = createSeededRandom(17017)
    const second = createSeededRandom(17017)
    expect([first.next(), first.next(), first.next()]).toEqual([second.next(), second.next(), second.next()])
  })

  it('相同案件编号产生相同场景', () => {
    expect(scenarioFingerprint(createScenario(42))).toBe(scenarioFingerprint(createScenario(42)))
  })

  it('不同案件编号可以产生不同场景', () => {
    expect(scenarioFingerprint(createScenario(42))).not.toBe(scenarioFingerprint(createScenario(43)))
  })
})
