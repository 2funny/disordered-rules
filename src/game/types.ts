export type RoomId =
  | 'guestRoom'
  | 'westHall'
  | 'livingRoom'
  | 'kitchen'
  | 'study'
  | 'stairs'
  | 'eastHall'
  | 'masterBedroom'

export type NpcId = 'maid' | 'oldMan' | 'girl'
export type RulePackId = 'consent' | 'encounter' | 'gift'
export type GamePhase = 'intro' | 'playing' | 'won' | 'dead'
export type DialogueChoice = 'agree' | 'refuse' | 'question' | 'ignore'
export type RuleVerdict = 'unknown' | 'trusted' | 'suspicious' | 'false'
export type DeductionTrigger = 'repeatedAgreement' | 'multiRoomConversation' | 'acceptObject'
export type DeductionCondition = 'thirdAgreement' | 'thirdRoom' | 'returnBefore2330'

export interface ExitDefinition {
  roomId: RoomId
  label: string
}

export interface SearchableDefinition {
  id: string
  label: string
  description: string
  sanityCost?: number
}

export interface RoomDefinition {
  id: RoomId
  name: string
  floor: 1 | 2
  description: string
  lowSanityDescription: string
  exits: ExitDefinition[]
  searchables: SearchableDefinition[]
  mapPosition: { x: number; y: number }
}

export interface NpcDefinition {
  id: NpcId
  name: string
  role: string
  description: string
  routes: RoomId[]
  opening: string
  requests: string[]
}

export interface ClueDefinition {
  id: string
  title: string
  content: string
  supports: RulePackId | 'common'
  weight: 'major' | 'minor'
}

export interface RulePackDefinition {
  id: RulePackId
  monsterId: NpcId
  hypothesis: string
  concealedName: string
  truth: string
  warning: string
  deathText: string
  solution: string
  clueIds: string[]
  deduction: {
    npcId: NpcId
    trigger: DeductionTrigger
    condition: DeductionCondition
  }
}

export interface HouseRule {
  id: string
  text: string
}

export interface ScenarioDefinition {
  seed: number
  activeRulePackId: RulePackId
  falseHouseRuleId: string
  cluePlacements: Record<string, string>
  npcRouteOffsets: Record<NpcId, number>
}

export interface GameLogEntry {
  id: number
  minute: number
  tone: 'normal' | 'warning' | 'danger' | 'clue'
  text: string
}

export interface RuleProgress {
  consecutiveAgrees: number
  conversationRooms: RoomId[]
  carryingDoll: boolean
  dollReturned: boolean
}

export interface DeductionDraft {
  npcId: NpcId | null
  trigger: DeductionTrigger | null
  condition: DeductionCondition | null
}

export interface PersistedGameState {
  version: 2
  phase: GamePhase
  scenario: ScenarioDefinition | null
  minute: number
  sanity: number
  currentRoomId: RoomId
  visitedRoomIds: RoomId[]
  inspectedIds: string[]
  discoveredClueIds: string[]
  inventory: string[]
  ruleProgress: RuleProgress
  observedRulePackIds: RulePackId[]
  npcConversationCounts: Record<NpcId, number>
  hasRulebook: boolean
  falseRuleDiscovered: boolean
  knockPending: boolean
  knockResolved: boolean
  houseRuleVerdicts: Record<string, RuleVerdict>
  logs: GameLogEntry[]
  nextLogId: number
  deductionDraft: DeductionDraft
  endingTitle: string
  endingText: string
}
