import { GIFT_DEADLINE_MINUTE, rulePacks } from '../content'
import type { DeductionDraft, DialogueChoice, NpcId, RequestKind, RoomId, RulePackId, RuleProgress } from '../types'

export interface RuleEvaluationInput {
  activeRulePackId: RulePackId
  npcId: NpcId
  roomId: RoomId
  choice: DialogueChoice
  requestKind: RequestKind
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
    if (input.activeRulePackId === 'maid-agree-once' && input.choice === 'agree') {
      deathText = rulePacks['maid-agree-once'].deathText
    }
    if (input.activeRulePackId === 'maid-agree-three' && progress.consecutiveAgrees === 2) {
      warning = rulePacks['maid-agree-three'].warning
    }
    if (input.activeRulePackId === 'maid-agree-three' && progress.consecutiveAgrees >= 3) {
      deathText = rulePacks['maid-agree-three'].deathText
    }
    if (input.activeRulePackId === 'maid-refuse' && input.choice === 'refuse') {
      deathText = rulePacks['maid-refuse'].deathText
    }
  }

  if (input.npcId === 'oldMan') {
    progress.consecutiveOldManSilences = input.choice === 'silent'
      ? progress.consecutiveOldManSilences + 1
      : 0
    if (input.activeRulePackId === 'oldman-silence' && progress.consecutiveOldManSilences === 1) {
      warning = rulePacks['oldman-silence'].warning
    }
    if (input.activeRulePackId === 'oldman-silence' && progress.consecutiveOldManSilences >= 2) {
      deathText = rulePacks['oldman-silence'].deathText
    }
    if (input.choice !== 'silent') {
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
  }

  if (input.npcId === 'girl' && input.requestKind === 'gift' && input.choice === 'agree' && !progress.dollReturned) {
    progress.carryingDoll = true
    receivedItem = '旧布娃娃'
    if (input.activeRulePackId === 'gift') warning = rulePacks.gift.warning
  }
  if (input.npcId === 'girl' && input.requestKind === 'gift' && input.choice === 'refuse' && input.activeRulePackId === 'girl-refuse-gift') {
    deathText = rulePacks['girl-refuse-gift'].deathText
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
