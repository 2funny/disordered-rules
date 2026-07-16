import { describe, expect, it } from 'vitest'
import { clues, rulePacks } from '../src/game/content'
import { cluePlacementTiers, createScenario, isScenarioSolvable } from '../src/game/engine/scenario'

describe('场景生成器', () => {
  it('每个测试种子都放置了本局全部关键线索', () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      expect(isScenarioSolvable(createScenario(seed))).toBe(true)
    }
  })

  it('能够覆盖三套规则包', () => {
    const generated = new Set(Array.from({ length: 100 }, (_, index) => createScenario(index + 1).activeRulePackId))
    expect(generated).toEqual(new Set(Object.keys(rulePacks)))
  })

  it('每条线索只放置一次', () => {
    const scenario = createScenario(17017)
    const clueIds = Object.values(scenario.cluePlacements)
    expect(new Set(clueIds).size).toBe(clueIds.length)
  })

  it('核心证据分别落在早期、中段和二楼区域', () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      const scenario = createScenario(seed)
      const activeSearchableIds = Object.entries(scenario.cluePlacements)
        .filter(([, clueId]) => clues[clueId]?.supports === scenario.activeRulePackId)
        .map(([searchableId]) => searchableId)
      expect(activeSearchableIds.some((id) => (cluePlacementTiers.early as readonly string[]).includes(id))).toBe(true)
      expect(activeSearchableIds.some((id) => (cluePlacementTiers.middle as readonly string[]).includes(id))).toBe(true)
      expect(activeSearchableIds.some((id) => (cluePlacementTiers.late as readonly string[]).includes(id))).toBe(true)
    }
  })

  it('午夜规则始终有效，不会被选为随机假规则', () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      expect(createScenario(seed).falseHouseRuleId).not.toBe('rule-midnight')
    }
  })
})
