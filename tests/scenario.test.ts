import { describe, expect, it } from 'vitest'
import { ambientEvents, clues, rulePacks } from '../src/game/content'
import { cluePlacementTiers, createScenario, isScenarioSolvable } from '../src/game/engine/scenario'

describe('场景生成器', () => {
  it('每个测试种子都放置了本局全部关键线索', () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      expect(isScenarioSolvable(createScenario(seed))).toBe(true)
    }
  })

  it('能够覆盖全部随机规则包', () => {
    const generated = new Set(Array.from({ length: 300 }, (_, index) => createScenario(index + 1).activeRulePackId))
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

  it('死亡上限和NPC请求顺序在案件内固定但会随新案件变化', () => {
    const repeated = createScenario(17017)
    expect(createScenario(17017)).toEqual(repeated)
    const scenarios = Array.from({ length: 40 }, (_, index) => createScenario(index + 1))
    expect(new Set(scenarios.map((scenario) => scenario.deathLimit)).size).toBeGreaterThan(1)
    expect(new Set(scenarios.map((scenario) => scenario.npcRequestOrders.maid.join(','))).size).toBeGreaterThan(1)
  })

  it('每套规则包都包含带血迹提示的危险事件', () => {
    Object.values(ambientEvents).forEach((events) => {
      expect(events).toHaveLength(3)
      expect(events.some((event) => event.tone === 'danger')).toBe(true)
    })
  })

  it('残缺线索不会直接写出周先生的完整死亡条件', () => {
    expect(clues['encounter-2'].content).toContain('……')
    expect(clues['encounter-2'].content).not.toContain('第三次取代')
  })
})
