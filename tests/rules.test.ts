import { describe, expect, it } from 'vitest'
import { evaluateDialogueRule, evaluateTimedDeath, identifyRulePack } from '../src/game/engine/rules'
import type { RuleProgress } from '../src/game/types'

function progress(): RuleProgress {
  return { consecutiveAgrees: 0, conversationRooms: [], carryingDoll: false, dollReturned: false }
}

describe('规则引擎', () => {
  it('连续三次同意才触发肯定回答规律', () => {
    let state = progress()
    for (let index = 0; index < 2; index += 1) {
      const result = evaluateDialogueRule({ activeRulePackId: 'consent', npcId: 'maid', roomId: 'kitchen', choice: 'agree', progress: state })
      state = result.progress
      expect(result.deathText).toBeNull()
    }
    const third = evaluateDialogueRule({ activeRulePackId: 'consent', npcId: 'maid', roomId: 'kitchen', choice: 'agree', progress: state })
    expect(third.deathText).not.toBeNull()
  })

  it('拒绝会中断连续同意', () => {
    let state = evaluateDialogueRule({ activeRulePackId: 'consent', npcId: 'maid', roomId: 'kitchen', choice: 'agree', progress: progress() }).progress
    state = evaluateDialogueRule({ activeRulePackId: 'consent', npcId: 'maid', roomId: 'kitchen', choice: 'refuse', progress: state }).progress
    expect(state.consecutiveAgrees).toBe(0)
  })

  it('周先生只记录不同房间的有效交谈', () => {
    let state = progress()
    state = evaluateDialogueRule({ activeRulePackId: 'encounter', npcId: 'oldMan', roomId: 'study', choice: 'question', progress: state }).progress
    state = evaluateDialogueRule({ activeRulePackId: 'encounter', npcId: 'oldMan', roomId: 'study', choice: 'agree', progress: state }).progress
    const ignored = evaluateDialogueRule({ activeRulePackId: 'encounter', npcId: 'oldMan', roomId: 'westHall', choice: 'ignore', progress: state })
    expect(ignored.progress.conversationRooms).toEqual(['study'])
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
