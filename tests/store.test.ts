import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { npcs, rulePacks, START_MINUTE } from '../src/game/content'
import { useGameStore } from '../src/game/store'

describe('调查闭环', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('不会仅凭三份线索提前解锁最终推断', () => {
    const game = useGameStore()
    game.startNewGame(42)
    game.inspectedIds.push('front-door')
    game.discoveredClueIds.push('common-1', 'encounter-1', 'encounter-2')
    expect(game.deductionReady).toBe(false)
  })

  it('提供三小时三十分钟的调查窗口', () => {
    const game = useGameStore()
    game.startNewGame(42)
    expect(START_MINUTE).toBe(20 * 60 + 30)
    expect(game.remainingTime).toBe('03:30')
  })

  it('要求正门、探索、异常观察和错误守则全部完成', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const falseRuleId = game.scenario!.falseHouseRuleId
    game.inspectedIds.push('front-door')
    game.discoveredClueIds.push('common-1', 'common-2', 'encounter-1', 'encounter-2', 'encounter-3')
    game.visitedRoomIds.push('masterBedroom')
    game.observedRulePackIds.push(game.scenario!.activeRulePackId)
    game.hasRulebook = true
    game.falseRuleDiscovered = true
    game.houseRuleVerdicts[falseRuleId] = 'false'
    expect(game.deductionReady).toBe(true)
  })

  it('显示当前推断对应的关键证据数量', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const pack = rulePacks[game.scenario!.activeRulePackId]
    game.deductionDraft = { ...pack.deduction }
    game.discoveredClueIds.push(...pack.clueIds.slice(0, 2))
    expect(game.matchingMajorClueCount).toBe(2)
    game.discoveredClueIds.push(pack.clueIds[2]!)
    expect(game.matchingMajorClueCount).toBe(3)
  })

  it('行动记录使用行动完成时间', () => {
    const game = useGameStore()
    game.startNewGame(42)
    game.inspect('guest-bed')
    const inspectionLog = game.logs.find((entry) => entry.text.includes('枕套内侧'))
    expect(inspectionLog?.minute).toBe(START_MINUTE + 10)
  })

  it('林姨的后续请求不假定玩家已经同意', () => {
    expect(npcs.maid.requests[1]).toBe('“再替我确认一次，好吗？”')
  })

  it('完整证据链和正确组合可以通关', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const scenario = game.scenario!
    const pack = rulePacks[scenario.activeRulePackId]
    game.currentRoomId = 'livingRoom'
    game.inspectedIds.push('front-door')
    game.discoveredClueIds.push('common-1', 'common-2', ...pack.clueIds)
    game.visitedRoomIds.push('masterBedroom')
    game.observedRulePackIds.push(scenario.activeRulePackId)
    game.hasRulebook = true
    game.falseRuleDiscovered = true
    game.houseRuleVerdicts[scenario.falseHouseRuleId] = 'false'
    game.deductionDraft = { ...pack.deduction }
    game.attemptEscape()
    expect(game.phase).toBe('won')
  })
})
