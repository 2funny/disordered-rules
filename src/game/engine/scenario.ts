import { allSearchableIds, houseRules, npcs, rulePacks, START_MINUTE } from '../content'
import type { NpcId, RulePackId, ScenarioDefinition } from '../types'
import { createSeededRandom, normalizeSeed } from './random'

const rulePackIds = Object.keys(rulePacks) as RulePackId[]
const npcIds = Object.keys(npcs) as NpcId[]
export const cluePlacementTiers = {
  early: ['guest-clock', 'hall-frames', 'living-tv', 'kitchen-cabinet'],
  middle: ['kitchen-bin', 'study-drawer', 'stairs-scratches'],
  late: ['east-mirror', 'master-photo', 'toy-chest'],
} as const

export function createScenario(seed: number): ScenarioDefinition {
  const normalizedSeed = normalizeSeed(seed)
  const random = createSeededRandom(normalizedSeed)
  const activeRulePackId = rulePackIds[random.integer(rulePackIds.length)]!
  const activeClues = rulePacks[activeRulePackId].clueIds
  const decoyClues = rulePackIds
    .filter((id) => id !== activeRulePackId)
    .map((id) => rulePacks[id].clueIds[random.integer(rulePacks[id].clueIds.length)]!)
  const cluePlacements: Record<string, string> = {}
  const activeTargets = [
    cluePlacementTiers.early[random.integer(cluePlacementTiers.early.length)]!,
    cluePlacementTiers.middle[random.integer(cluePlacementTiers.middle.length)]!,
    cluePlacementTiers.late[random.integer(cluePlacementTiers.late.length)]!,
  ]
  random.shuffle(activeClues).forEach((clueId, index) => {
    cluePlacements[activeTargets[index]!] = clueId
  })
  cluePlacements['front-door'] = 'common-1'
  cluePlacements['guest-bed'] = 'common-2'

  const reservedIds = new Set([...activeTargets, 'front-door', 'guest-bed', 'study-register'])
  const decoyTargets = random.shuffle(allSearchableIds.filter((id) => !reservedIds.has(id))).slice(0, decoyClues.length)
  decoyClues.forEach((clueId, index) => {
    cluePlacements[decoyTargets[index]!] = clueId
  })

  const falsifiableRules = houseRules.filter((rule) => rule.id !== 'rule-midnight')
  const npcRequestOrders = Object.fromEntries(npcIds.map((npcId) => [
    npcId,
    random.shuffle(npcs[npcId].requests.map((_, index) => index)),
  ])) as Record<NpcId, number[]>
  return {
    seed: normalizedSeed,
    activeRulePackId,
    falseHouseRuleId: falsifiableRules[random.integer(falsifiableRules.length)]!.id,
    deathLimit: 3 + random.integer(3),
    cluePlacements,
    npcRouteOffsets: {
      maid: random.integer(4),
      oldMan: random.integer(4),
      girl: random.integer(4),
    },
    npcRequestOrders,
  }
}

export function scenarioFingerprint(scenario: ScenarioDefinition): string {
  return [
    scenario.activeRulePackId,
    scenario.falseHouseRuleId,
    scenario.deathLimit,
    ...Object.entries(scenario.cluePlacements).sort(),
    ...Object.entries(scenario.npcRequestOrders).sort(),
  ].join('|')
}

export function getNpcRoom(
  minute: number,
  routes: readonly string[],
  routeOffset: number,
): string {
  const elapsedSteps = Math.max(0, Math.floor((minute - START_MINUTE) / 15))
  return routes[(elapsedSteps + routeOffset) % routes.length] ?? routes[0] ?? ''
}

export function isScenarioSolvable(scenario: ScenarioDefinition): boolean {
  const placedClueIds = new Set(Object.values(scenario.cluePlacements))
  return rulePacks[scenario.activeRulePackId].clueIds.every((id) => placedClueIds.has(id))
}
