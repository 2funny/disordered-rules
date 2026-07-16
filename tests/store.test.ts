import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { ambientEvents, npcs, rulePacks, START_MINUTE } from '../src/game/content'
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

  it('新案件先显示守则引导，确认后不再阻挡调查', () => {
    const game = useGameStore()
    game.startNewGame(42)
    expect(game.rulesBriefingPending).toBe(true)
    game.acknowledgeRulesBriefing()
    expect(game.rulesBriefingPending).toBe(false)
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

  it('调查会返回发现弹窗所需的物件和线索内容', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const discovery = game.inspect('guest-bed')
    expect(discovery).toMatchObject({
      visual: 'paper',
      actionLabel: '检查床铺',
      evidenceTitle: '住户守则残片',
    })
    expect(discovery?.evidenceContent).toContain('住户必须')
    expect(discovery?.evidenceContent).toContain('守则也可能')
  })

  it('死亡后重试保留同一案件规律和死亡记忆', () => {
    const game = useGameStore()
    game.startNewGame(17017)
    const scenarioBeforeDeath = JSON.stringify(game.scenario)
    const rulePackId = game.scenario!.activeRulePackId
    game.die('测试死亡', '测试', true)
    game.retryCase()
    expect(JSON.stringify(game.scenario)).toBe(scenarioBeforeDeath)
    expect(game.observedRulePackIds).toContain(rulePackId)
    expect(game.logs.some((entry) => entry.text.startsWith('死亡残忆：'))).toBe(true)
    expect(game.rulesBriefingPending).toBe(false)
  })

  it('移动到新房间时不会记录玩家未目击的NPC离场', () => {
    const game = useGameStore()
    game.startNewGame(42)
    game.minute = 21 * 60 + 25
    game.moveTo('westHall')
    const movementLogs = game.logs.filter((entry) => entry.minute === 21 * 60 + 30)
    expect(movementLogs.some((entry) => entry.text.includes('没有告别'))).toBe(false)
    expect(movementLogs.some((entry) => entry.text.includes('进入了'))).toBe(false)
  })

  it('跨过规则包事件时间时会记录专属屋内异动', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const packId = game.scenario!.activeRulePackId
    const event = ambientEvents[packId][0]!
    game.minute = event.minute - 5
    game.wait()
    expect(game.logs.some((entry) => entry.text.includes(event.text))).toBe(true)
  })

  it('NPC请求包含多种情境并按案件固定排序', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const firstOrder = [...game.scenario!.npcRequestOrders.maid]
    game.startNewGame(42)
    expect(game.scenario!.npcRequestOrders.maid).toEqual(firstOrder)
    expect(new Set(npcs.maid.requests.map((request) => request.kind))).toEqual(new Set(['help', 'invitation', 'identity']))
  })

  it('公开帮忙守则与首次同意隐藏规律可能形成必死冲突', () => {
    const game = useGameStore()
    game.startNewGame(7)
    game.scenario!.activeRulePackId = 'maid-agree-once'
    game.scenario!.falseHouseRuleId = 'rule-knock'
    game.scenario!.npcRequestOrders.maid = [0, 1, 2, 3]
    game.scenario!.npcRouteOffsets.maid = 0
    game.currentRoomId = 'kitchen'
    game.talkTo('maid', 'refuse')
    expect(game.endingTitle).toBe('违反住户守则')
    expect(game.endingText).not.toContain('本局真正规律')

    game.startNewGame(7)
    game.scenario!.activeRulePackId = 'maid-agree-once'
    game.scenario!.falseHouseRuleId = 'rule-knock'
    game.scenario!.npcRequestOrders.maid = [0, 1, 2, 3]
    game.scenario!.npcRouteOffsets.maid = 0
    game.currentRoomId = 'kitchen'
    game.talkTo('maid', 'agree')
    expect(game.endingTitle).toBe('隐藏规律成立')
    expect(game.endingText).toContain('本局真正规律')
  })

  it('死亡痕迹达到隐藏上限后不能继续重试', () => {
    const game = useGameStore()
    game.startNewGame(42)
    const limit = game.scenario!.deathLimit
    for (let count = 1; count <= limit; count += 1) {
      game.die('测试死亡', '测试')
      expect(game.deathCount).toBe(count)
      if (count < limit) game.retryCase()
    }
    expect(game.canRetryCase).toBe(false)
    expect(game.endingTitle).toBe('轮回终止')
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
    expect(game.endingTitle).toBe('你带着真相离开')
  })
})
