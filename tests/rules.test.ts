import { describe, expect, it } from 'vitest'
import { evaluateDialogueRule, evaluateTimedDeath, identifyRulePack } from '../src/game/engine/rules'
import type { RuleProgress } from '../src/game/types'

function progress(): RuleProgress {
  return { consecutiveAgrees: 0, consecutiveOldManSilences: 0, conversationRooms: [], carryingDoll: false, dollReturned: false }
}

describe('规则引擎', () => {
  it('连续三次同意才触发连续肯定规律', () => {
    let state = progress()
    for (let index = 0; index < 2; index += 1) {
      const result = evaluateDialogueRule({ activeRulePackId: 'maid-agree-three', npcId: 'maid', roomId: 'kitchen', choice: 'agree', requestKind: 'invitation', progress: state })
      state = result.progress
      expect(result.deathText).toBeNull()
    }
    const third = evaluateDialogueRule({ activeRulePackId: 'maid-agree-three', npcId: 'maid', roomId: 'kitchen', choice: 'agree', requestKind: 'invitation', progress: state })
    expect(third.deathText).not.toBeNull()
  })

  it('首次同意规律会在第一次肯定回答时触发', () => {
    const result = evaluateDialogueRule({ activeRulePackId: 'maid-agree-once', npcId: 'maid', roomId: 'kitchen', choice: 'agree', requestKind: 'invitation', progress: progress() })
    expect(result.deathText).not.toBeNull()
  })

  it('拒绝规律只在明确拒绝时触发', () => {
    const silence = evaluateDialogueRule({ activeRulePackId: 'maid-refuse', npcId: 'maid', roomId: 'kitchen', choice: 'silent', requestKind: 'invitation', progress: progress() })
    const refusal = evaluateDialogueRule({ activeRulePackId: 'maid-refuse', npcId: 'maid', roomId: 'kitchen', choice: 'refuse', requestKind: 'invitation', progress: progress() })
    expect(silence.deathText).toBeNull()
    expect(refusal.deathText).not.toBeNull()
  })

  it('拒绝会中断连续同意', () => {
    let state = evaluateDialogueRule({ activeRulePackId: 'maid-agree-three', npcId: 'maid', roomId: 'kitchen', choice: 'agree', requestKind: 'invitation', progress: progress() }).progress
    state = evaluateDialogueRule({ activeRulePackId: 'maid-agree-three', npcId: 'maid', roomId: 'kitchen', choice: 'refuse', requestKind: 'invitation', progress: state }).progress
    expect(state.consecutiveAgrees).toBe(0)
  })

  it('周先生只记录不同房间的有效交谈', () => {
    let state = progress()
    state = evaluateDialogueRule({ activeRulePackId: 'encounter', npcId: 'oldMan', roomId: 'study', choice: 'refuse', requestKind: 'identity', progress: state }).progress
    state = evaluateDialogueRule({ activeRulePackId: 'encounter', npcId: 'oldMan', roomId: 'study', choice: 'agree', requestKind: 'help', progress: state }).progress
    const silent = evaluateDialogueRule({ activeRulePackId: 'encounter', npcId: 'oldMan', roomId: 'westHall', choice: 'silent', requestKind: 'invitation', progress: state })
    expect(silent.progress.conversationRooms).toEqual(['study'])
  })

  it('连续两次对周先生沉默会触发沉默规律', () => {
    const first = evaluateDialogueRule({ activeRulePackId: 'oldman-silence', npcId: 'oldMan', roomId: 'study', choice: 'silent', requestKind: 'identity', progress: progress() })
    const second = evaluateDialogueRule({ activeRulePackId: 'oldman-silence', npcId: 'oldMan', roomId: 'westHall', choice: 'silent', requestKind: 'help', progress: first.progress })
    expect(first.deathText).toBeNull()
    expect(second.deathText).not.toBeNull()
  })

  it('只有在赠物请求中同意才会接过娃娃', () => {
    const ordinary = evaluateDialogueRule({ activeRulePackId: 'gift', npcId: 'girl', roomId: 'eastHall', choice: 'agree', requestKind: 'help', progress: progress() })
    const gift = evaluateDialogueRule({ activeRulePackId: 'gift', npcId: 'girl', roomId: 'eastHall', choice: 'agree', requestKind: 'gift', progress: progress() })
    expect(ordinary.receivedItem).toBeNull()
    expect(gift.receivedItem).toBe('旧布娃娃')
  })

  it('拒收规律只在小满递出物品时触发', () => {
    const ordinary = evaluateDialogueRule({ activeRulePackId: 'girl-refuse-gift', npcId: 'girl', roomId: 'eastHall', choice: 'refuse', requestKind: 'help', progress: progress() })
    const refusedGift = evaluateDialogueRule({ activeRulePackId: 'girl-refuse-gift', npcId: 'girl', roomId: 'eastHall', choice: 'refuse', requestKind: 'gift', progress: progress() })
    expect(ordinary.deathText).toBeNull()
    expect(refusedGift.deathText).not.toBeNull()
  })

  it('未归还娃娃会在十一点半触发死亡', () => {
    const state = { ...progress(), carryingDoll: true }
    expect(evaluateTimedDeath('gift', 1405, 1410, state)).not.toBeNull()
    expect(evaluateTimedDeath('gift', 1415, 1420, state)).not.toBeNull()
    expect(evaluateTimedDeath('gift', 1405, 1410, { ...state, dollReturned: true })).toBeNull()
  })

  it('只接受完整匹配的组合式推断', () => {
    expect(identifyRulePack({
      npcId: 'oldMan',
      trigger: 'multiRoomConversation',
      condition: 'thirdRoom',
    })).toBe('encounter')
    expect(identifyRulePack({
      npcId: 'oldMan',
      trigger: 'repeatedAgreement',
      condition: 'thirdRoom',
    })).toBeNull()
  })
})
