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
export type RulePackId =
  | 'maid-agree-once'
  | 'maid-agree-three'
  | 'maid-refuse'
  | 'encounter'
  | 'oldman-silence'
  | 'gift'
  | 'girl-refuse-gift'
export type GamePhase = 'intro' | 'playing' | 'won' | 'dead'
export type DialogueChoice = 'agree' | 'silent' | 'refuse'
export type RequestKind = 'help' | 'identity' | 'invitation' | 'gift'
export type RuleVerdict = 'unknown' | 'trusted' | 'suspicious' | 'false'
export type DeductionTrigger =
  | 'answerAgreement'
  | 'repeatedAgreement'
  | 'answerRefusal'
  | 'multiRoomConversation'
  | 'repeatedSilence'
  | 'acceptObject'
  | 'refuseObject'
export type DeductionCondition =
  | 'firstAgreement'
  | 'thirdAgreement'
  | 'firstRefusal'
  | 'thirdRoom'
  | 'secondSilence'
  | 'returnBefore2330'
  | 'firstGiftRefusal'
export type DiscoveryVisual = 'paper' | 'photo' | 'mirror' | 'object' | 'mark' | 'door'

export interface ExitDefinition {
  roomId: RoomId
  label: string
}

export interface SearchableDefinition {
  id: string
  label: string
  description: string
  visual: DiscoveryVisual
  sanityCost?: number
}

export interface InspectionDiscovery {
  visual: DiscoveryVisual
  actionLabel: string
  observation: string
  evidenceTitle: string | null
  evidenceContent: string | null
}

export interface RoomDefinition {
  id: RoomId
  name: string
  floor: 1 | 2
  description: string
  lowSanityDescription: string
  exits: ExitDefinition[]
  searchables: SearchableDefinition[]
  mapPosition: { x: number; y: number; width: number; height: number }
}

export interface NpcRequestDefinition {
  kind: RequestKind
  text: string
}

export interface NpcDefinition {
  id: NpcId
  name: string
  role: string
  description: string
  routes: RoomId[]
  opening: string
  requests: NpcRequestDefinition[]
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
  deathLimit: number
  cluePlacements: Record<string, string>
  npcRouteOffsets: Record<NpcId, number>
  npcRequestOrders: Record<NpcId, number[]>
}

export interface GameLogEntry {
  id: number
  minute: number
  tone: 'normal' | 'warning' | 'danger' | 'clue'
  text: string
}

export interface RuleProgress {
  consecutiveAgrees: number
  consecutiveOldManSilences: number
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
  version: 5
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
  deathCount: number
  rulesBriefingPending: boolean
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
