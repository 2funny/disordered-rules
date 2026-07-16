import { GIFT_DEADLINE_MINUTE, rulePacks } from '../content'
import type { DeductionDraft, DialogueChoice, NpcId, RoomId, RulePackId, RuleProgress } from '../types'

export interface RuleEvaluationInput {
  activeRulePackId: RulePackId
  npcId: NpcId
  roomId: RoomId
  choice: DialogueChoice
  progress: RuleProgress
}

export interface RuleEvaluationResult {
  progress: RuleProgress
  warning: string | null
  deathText: string | null
  receivedItem: string | null
}

export function evaluateDialogueRule(input: RuleEvaluationInput): RuleEvaluationResult {
  const progress: RuleProgress = {
    ...input.progress,
    conversationRooms: [...input.progress.conversationRooms],
  }
  let warning: string | null = null
  let deathText: string | null = null
  let receivedItem: string | null = null

  if (input.npcId === 'maid') {
    progress.consecutiveAgrees = input.choice === 'agree' ? progress.consecutiveAgrees + 1 : 0
    if (input.activeRulePackId === 'consent' && progress.consecutiveAgrees === 2) {
      warning = rulePacks.consent.warning
    }
    if (input.activeRulePackId === 'consent' && progress.consecutiveAgrees >= 3) {
      deathText = rulePacks.consent.deathText
    }
  }

  if (input.npcId === 'oldMan' && input.choice !== 'ignore') {
    if (!progress.conversationRooms.includes(input.roomId)) {
      progress.conversationRooms.push(input.roomId)
    }
    if (input.activeRulePackId === 'encounter' && progress.conversationRooms.length === 2) {
      warning = rulePacks.encounter.warning
    }
    if (input.activeRulePackId === 'encounter' && progress.conversationRooms.length >= 3) {
      deathText = rulePacks.encounter.deathText
    }
  }

  if (input.npcId === 'girl' && input.choice === 'agree' && !progress.dollReturned) {
    progress.carryingDoll = true
    receivedItem = '旧布娃娃'
    if (input.activeRulePackId === 'gift') warning = rulePacks.gift.warning
  }

  return { progress, warning, deathText, receivedItem }
}

export function evaluateTimedDeath(
  activeRulePackId: RulePackId,
  _previousMinute: number,
  currentMinute: number,
  progress: RuleProgress,
): string | null {
  const deadlineReached = currentMinute >= GIFT_DEADLINE_MINUTE
  if (activeRulePackId === 'gift' && deadlineReached && progress.carryingDoll && !progress.dollReturned) {
    return rulePacks.gift.deathText
  }
  return null
}

export function identifyRulePack(draft: DeductionDraft): RulePackId | null {
  const matched = (Object.keys(rulePacks) as RulePackId[]).find((id) => {
    const expected = rulePacks[id].deduction
    return expected.npcId === draft.npcId
      && expected.trigger === draft.trigger
      && expected.condition === draft.condition
  })
  return matched ?? null
}
