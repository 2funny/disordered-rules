import { defineStore } from 'pinia'
import {
  ambientEvents,
  clues,
  deathLimitHints,
  FINAL_DEADLINE_MINUTE,
  falseRuleEvidence,
  houseRules,
  npcs,
  rooms,
  rulePacks,
  START_MINUTE,
} from './content'
import { evaluateDialogueRule, evaluateTimedDeath, identifyRulePack } from './engine/rules'
import { createScenario, getNpcRoom } from './engine/scenario'
import type {
  DeductionCondition,
  DeductionTrigger,
  DialogueChoice,
  GameLogEntry,
  InspectionDiscovery,
  NpcId,
  NpcRequestDefinition,
  PersistedGameState,
  RoomId,
  RuleVerdict,
  ScenarioDefinition,
} from './types'

const SAVE_KEY = 'disordered-rules-save-v5'
const LEGACY_SAVE_KEYS = ['disordered-rules-save-v4', 'disordered-rules-save-v3', 'disordered-rules-save-v2', 'strange-house-save-v2', 'strange-house-save-v1']
const KNOCK_MINUTE = 22 * 60 + 30
const npcIds = Object.keys(npcs) as NpcId[]

export function hasSavedGame(): boolean {
  if (typeof localStorage === 'undefined') return false
  return [SAVE_KEY, ...LEGACY_SAVE_KEYS].some((key) => Boolean(localStorage.getItem(key)))
}

function getNpcIdsAtRoom(
  scenario: ScenarioDefinition,
  minute: number,
  roomId: RoomId,
): NpcId[] {
  return npcIds.filter((npcId) => {
    const npc = npcs[npcId]
    return getNpcRoom(minute, npc.routes, scenario.npcRouteOffsets[npcId]) === roomId
  })
}

function getScenarioNpcRequest(
  scenario: ScenarioDefinition,
  npcId: NpcId,
  conversationCount: number,
): NpcRequestDefinition {
  const requests = npcs[npcId].requests
  const order = scenario.npcRequestOrders[npcId]
  const requestIndex = order[conversationCount % order.length] ?? 0
  return requests[requestIndex] ?? requests[0]!
}

function createInitialState(): PersistedGameState {
  return {
    version: 5,
    phase: 'intro',
    scenario: null,
    minute: START_MINUTE,
    sanity: 100,
    currentRoomId: 'guestRoom',
    visitedRoomIds: ['guestRoom'],
    inspectedIds: [],
    discoveredClueIds: [],
    inventory: [],
    ruleProgress: {
      consecutiveAgrees: 0,
      consecutiveOldManSilences: 0,
      conversationRooms: [],
      carryingDoll: false,
      dollReturned: false,
    },
    observedRulePackIds: [],
    deathCount: 0,
    rulesBriefingPending: false,
    npcConversationCounts: { maid: 0, oldMan: 0, girl: 0 },
    hasRulebook: true,
    falseRuleDiscovered: false,
    knockPending: false,
    knockResolved: false,
    houseRuleVerdicts: Object.fromEntries(houseRules.map((rule) => [rule.id, 'unknown'])) as Record<string, RuleVerdict>,
    logs: [],
    nextLogId: 1,
    deductionDraft: { npcId: null, trigger: null, condition: null },
    endingTitle: '',
    endingText: '',
  }
}

function isPersistedState(value: unknown): value is PersistedGameState {
  return typeof value === 'object' && value !== null && 'version' in value && value.version === 5
}

function getLegacyScenarioSeed(value: unknown): number | null {
  if (typeof value !== 'object' || value === null || !('scenario' in value)) return null
  const scenario = value.scenario
  if (typeof scenario !== 'object' || scenario === null || !('seed' in scenario)) return null
  return typeof scenario.seed === 'number' && Number.isFinite(scenario.seed) ? scenario.seed : null
}

export const useGameStore = defineStore('game', {
  state: createInitialState,

  getters: {
    currentRoom: (state) => rooms[state.currentRoomId],
    activeRulePack(state) {
      return state.scenario ? rulePacks[state.scenario.activeRulePackId] : null
    },
    formattedTime: (state) => {
      const normalized = state.minute % (24 * 60)
      return `${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`
    },
    remainingTime: (state) => {
      const remaining = Math.max(0, FINAL_DEADLINE_MINUTE - state.minute)
      return `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
    },
    visibleNpcIds(state): NpcId[] {
      if (!state.scenario || state.phase !== 'playing') return []
      return getNpcIdsAtRoom(state.scenario, state.minute, state.currentRoomId)
    },
    discoveredClues: (state) => state.discoveredClueIds.map((id) => clues[id]).filter(Boolean),
    matchingMajorClueCount(state): number {
      const rulePackId = identifyRulePack(state.deductionDraft)
      if (!rulePackId) return 0
      return state.discoveredClueIds.filter(
        (id) => clues[id]?.supports === rulePackId && clues[id]?.weight === 'major',
      ).length
    },
    falseRuleCorrectlyMarked(state): boolean {
      return Boolean(
        state.scenario
        && state.falseRuleDiscovered
        && state.houseRuleVerdicts[state.scenario.falseHouseRuleId] === 'false',
      )
    },
    deductionReady(): boolean {
      return this.inspectedIds.includes('front-door')
        && this.discoveredClueIds.length >= 5
        && this.visitedRoomIds.includes('masterBedroom')
        && this.observedRulePackIds.length > 0
        && this.falseRuleCorrectlyMarked
    },
    canContinue: (state) => state.phase === 'playing' && state.scenario !== null,
    canRetryCase: (state) => Boolean(
      state.phase === 'dead'
      && state.scenario
      && state.deathCount < state.scenario.deathLimit,
    ),
  },

  actions: {
    startNewGame(seed = Date.now()) {
      Object.assign(this, createInitialState())
      this.scenario = createScenario(seed)
      this.phase = 'playing'
      this.rulesBriefingPending = true
      this.addLog('normal', '你在陌生的客房醒来。墙内的时钟刚走过八点半，正门方向传来锁舌滑动的声音。')
      this.addLog('warning', '床边压着一页住户守则。违反仍然生效的条目会立刻死亡，但其中一条可能经过伪造。')
      this.addLog('normal', deathLimitHints[this.scenario.deathLimit] ?? '房间里有一些难以解释的旧痕迹。')
      this.persist()
    },

    loadSavedGame(): boolean {
      try {
        const sourceKey = [SAVE_KEY, ...LEGACY_SAVE_KEYS].find((key) => localStorage.getItem(key))
        if (!sourceKey) return false
        const raw = localStorage.getItem(sourceKey)
        if (!raw) return false
        const parsed: unknown = JSON.parse(raw)
        if (!isPersistedState(parsed)) {
          const legacySeed = getLegacyScenarioSeed(parsed)
          if (legacySeed === null) return false
          this.startNewGame(legacySeed)
          localStorage.removeItem(sourceKey)
          this.addLog('warning', '案件规则已更新。旧调查按原案件编号重新开始。')
          this.persist()
          return true
        }
        Object.assign(this, parsed)
        if (sourceKey !== SAVE_KEY) {
          this.persist()
          localStorage.removeItem(sourceKey)
        }
        return true
      } catch {
        return false
      }
    },

    persist() {
      if (typeof localStorage === 'undefined') return
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.$state))
    },

    clearSave() {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(SAVE_KEY)
        LEGACY_SAVE_KEYS.forEach((key) => localStorage.removeItem(key))
      }
    },

    addLog(tone: GameLogEntry['tone'], text: string, minute?: number) {
      const logMinute = minute ?? this.minute
      this.logs.push({ id: this.nextLogId, minute: logMinute, tone, text })
      this.nextLogId += 1
      if (this.logs.length > 100) this.logs.shift()
    },

    acknowledgeRulesBriefing() {
      this.rulesBriefingPending = false
      this.persist()
    },

    moveTo(roomId: RoomId) {
      if (this.phase !== 'playing' || this.knockPending) return
      const exit = rooms[this.currentRoomId].exits.find((candidate) => candidate.roomId === roomId)
      if (!exit) return
      const completionMinute = this.minute + 5
      this.currentRoomId = roomId
      if (!this.visitedRoomIds.includes(roomId)) this.visitedRoomIds.push(roomId)
      this.addLog('normal', `你来到${rooms[roomId].name}。`, completionMinute)
      this.advanceTime(5, false)
    },

    getCurrentNpcRequest(npcId: NpcId): NpcRequestDefinition {
      if (!this.scenario) return npcs[npcId].requests[0]!
      return getScenarioNpcRequest(this.scenario, npcId, this.npcConversationCounts[npcId])
    },

    inspect(searchableId: string): InspectionDiscovery | null {
      if (this.phase !== 'playing' || this.knockPending || this.inspectedIds.includes(searchableId)) return null
      const searchable = rooms[this.currentRoomId].searchables.find((candidate) => candidate.id === searchableId)
      if (!searchable || !this.scenario) return null
      const completionMinute = this.minute + 10
      const clueId = this.scenario.cluePlacements[searchableId]
      const foundClue = clueId ? clues[clueId] : null
      const discovery: InspectionDiscovery = {
        visual: searchable.visual,
        actionLabel: searchable.label,
        observation: searchable.description,
        evidenceTitle: foundClue?.title ?? null,
        evidenceContent: foundClue?.content ?? null,
      }
      this.inspectedIds.push(searchableId)
      this.addLog('normal', searchable.description, completionMinute)

      if (searchableId === 'study-register') {
        this.hasRulebook = true
        this.falseRuleDiscovered = true
        discovery.evidenceTitle = '住户名册夹页'
        discovery.evidenceContent = falseRuleEvidence[this.scenario.falseHouseRuleId] ?? null
        this.addLog(
          'clue',
          '发现《住户名册夹页》：夹页记录与现行守则存在一处明显矛盾，需要结合内容自行判断。',
          completionMinute,
        )
      }

      if (clueId && !this.discoveredClueIds.includes(clueId)) {
        this.discoveredClueIds.push(clueId)
        this.addLog('clue', `发现线索《${clues[clueId].title}》：${clues[clueId].content}`, completionMinute)
      }

      const violatedMirrorRule = searchableId === 'east-mirror' && this.scenario.falseHouseRuleId !== 'rule-mirror'
      if (violatedMirrorRule) {
        this.addLog('danger', '镜布落地后，镜中的你没有同步转身。你违反了一条仍然有效的守则。', completionMinute)
      }
      if (searchable.sanityCost) this.changeSanity(-searchable.sanityCost)
      this.advanceTime(10)
      if (violatedMirrorRule && this.phase === 'playing') {
        this.die('违反住户守则', '白布完全落地。镜中的人替你转过身，而现实中的身体再也没有动过。')
      }
      return discovery
    },

    talkTo(npcId: NpcId, choice: DialogueChoice) {
      if (this.phase !== 'playing' || this.knockPending || !this.scenario || !this.visibleNpcIds.includes(npcId)) return
      const npc = npcs[npcId]
      const conversationCount = this.npcConversationCounts[npcId]
      const request = getScenarioNpcRequest(this.scenario, npcId, conversationCount)
      const completionMinute = this.minute + 5
      const choiceText: Record<DialogueChoice, string> = {
        agree: '你表示同意。',
        silent: '你保持沉默，没有作出回应。',
        refuse: '你明确拒绝。',
      }
      this.addLog('normal', `${npc.name}：${request.text} ${choiceText[choice]}`, completionMinute)
      this.npcConversationCounts[npcId] += 1

      const violatedHelpRule = request.kind === 'help'
        && choice !== 'agree'
        && this.scenario.falseHouseRuleId !== 'rule-help'
      const violatedIdentityRule = request.kind === 'identity'
        && choice !== 'silent'
        && this.scenario.falseHouseRuleId !== 'rule-identity'
      if (violatedHelpRule || violatedIdentityRule) {
        this.advanceTime(5)
        if (this.phase === 'playing') {
          const text = violatedHelpRule
            ? '你没有答应这次帮忙。说话声消失后，墙内伸出的手把你拖进了住户使用的窄门。'
            : '你对身份询问作出了回应。对方还没听完，住户名册便自行补全了你的全部经历。'
          this.die('违反住户守则', text)
        }
        return
      }

      const result = evaluateDialogueRule({
        activeRulePackId: this.scenario.activeRulePackId,
        npcId,
        roomId: this.currentRoomId,
        choice,
        requestKind: request.kind,
        progress: this.ruleProgress,
      })
      this.ruleProgress = result.progress
      if (result.receivedItem && !this.inventory.includes(result.receivedItem)) this.inventory.push(result.receivedItem)
      if (result.warning) {
        if (!this.observedRulePackIds.includes(this.scenario.activeRulePackId)) {
          this.observedRulePackIds.push(this.scenario.activeRulePackId)
        }
        this.addLog('warning', `异常观察：${result.warning}`, completionMinute)
        this.changeSanity(-10)
      }
      this.advanceTime(5)
      if (result.deathText && this.phase === 'playing') this.die('隐藏规律成立', result.deathText, true)
    },

    resolveKnock(openDoor: boolean) {
      if (this.phase !== 'playing' || !this.knockPending || !this.scenario) return
      const completionMinute = this.minute + 5
      this.knockPending = false
      this.knockResolved = true
      if (openDoor) {
        if (this.scenario.falseHouseRuleId === 'rule-knock') {
          this.addLog('clue', '门外没有人，只有一张写着“这一条今晚不生效”的空白便签。', completionMinute)
        } else {
          this.addLog('danger', '门外站着一个没有五官的人。你违反了一条仍然有效的守则。', completionMinute)
        }
      } else {
        this.addLog('normal', '你没有回应。第四次敲门后，门外的东西慢慢离开了。', completionMinute)
      }
      this.advanceTime(5)
      if (openDoor && this.scenario.falseHouseRuleId !== 'rule-knock' && this.phase === 'playing') {
        this.die('违反住户守则', '门外的人替你关上房门。门再次打开时，屋里已经没有属于你的脸。')
      }
    },

    returnDoll() {
      if (this.phase !== 'playing' || this.knockPending || this.currentRoomId !== 'masterBedroom' || !this.ruleProgress.carryingDoll) return
      const completionMinute = this.minute + 5
      this.ruleProgress.carryingDoll = false
      this.ruleProgress.dollReturned = true
      this.inventory = this.inventory.filter((item) => item !== '旧布娃娃')
      this.addLog('clue', '你把布娃娃放进玩具箱。箱盖自行合拢，二楼短暂地恢复了安静。', completionMinute)
      this.advanceTime(5)
    },

    wait() {
      if (this.phase !== 'playing' || this.knockPending) return
      const completionMinute = this.minute + 10
      this.addLog('warning', '你停下来听了一会儿。远处的脚步声改变了方向，并且离你更近了。', completionMinute)
      this.changeSanity(-3)
      this.advanceTime(10)
    },

    changeSanity(amount: number) {
      this.sanity = Math.max(0, Math.min(100, this.sanity + amount))
      if (this.sanity === 0 && this.phase === 'playing') {
        this.die('理智崩溃', '你终于看懂了墙纸后那些人的嘴形。他们一直在重复你的名字，而你已经不记得那是谁。')
      }
    },

    advanceTime(amount: number, trackNpcMovement = true) {
      if (this.phase !== 'playing' || !this.scenario) return
      const previousMinute = this.minute
      const previousNpcIds = trackNpcMovement
        ? getNpcIdsAtRoom(this.scenario, previousMinute, this.currentRoomId)
        : []
      this.minute += amount
      if (amount >= 10) this.changeSanity(-1)
      if (this.phase !== 'playing') return

      if (trackNpcMovement) {
        const currentNpcIds = getNpcIdsAtRoom(this.scenario, this.minute, this.currentRoomId)
        previousNpcIds.filter((id) => !currentNpcIds.includes(id)).forEach((id) => {
          this.addLog('normal', `${npcs[id].name}没有告别，转眼便不在房间里了。`)
        })
        currentNpcIds.filter((id) => !previousNpcIds.includes(id)).forEach((id) => {
          this.addLog('warning', `身后的门轻响了一声。${npcs[id].name}进入了${rooms[this.currentRoomId].name}。`)
        })
      }

      ambientEvents[this.scenario.activeRulePackId]
        .filter((event) => previousMinute < event.minute && this.minute >= event.minute)
        .forEach((event) => this.addLog(event.tone, `屋内异动：${event.text}`))

      if (previousMinute < KNOCK_MINUTE && this.minute >= KNOCK_MINUTE && !this.knockResolved) {
        this.knockPending = true
        this.addLog('warning', '当前房门响起连续四次敲击。外面的东西正在等待你的决定。')
      }

      const timedDeath = evaluateTimedDeath(
        this.scenario.activeRulePackId,
        previousMinute,
        this.minute,
        this.ruleProgress,
      )
      if (timedDeath) {
        this.die('逾期未还', timedDeath, true)
        return
      }
      if (this.minute >= FINAL_DEADLINE_MINUTE) {
        this.die('午夜住户', '午夜的钟声响起。正门没有承认你，住户名册却在最后一页补上了你的名字。')
        return
      }
      this.persist()
    },

    setDeductionNpc(npcId: NpcId) {
      this.deductionDraft.npcId = npcId
      this.persist()
    },

    setDeductionTrigger(trigger: DeductionTrigger) {
      this.deductionDraft.trigger = trigger
      this.persist()
    },

    setDeductionCondition(condition: DeductionCondition) {
      this.deductionDraft.condition = condition
      this.persist()
    },

    cycleRuleVerdict(ruleId: string) {
      const order: RuleVerdict[] = ['unknown', 'trusted', 'suspicious', 'false']
      const current = this.houseRuleVerdicts[ruleId] ?? 'unknown'
      this.houseRuleVerdicts[ruleId] = order[(order.indexOf(current) + 1) % order.length]!
      this.persist()
    },

    attemptEscape() {
      if (this.phase !== 'playing' || !this.scenario) return
      if (this.currentRoomId !== 'livingRoom') {
        this.addLog('warning', '答案必须当着正门说出。你需要先回到客厅。')
        return
      }
      if (!this.deductionReady) {
        this.addLog('warning', '调查链仍有缺口。正门没有接受一个无法被完整验证的结论。')
        return
      }
      const guessedRulePackId = identifyRulePack(this.deductionDraft)
      if (!guessedRulePackId || guessedRulePackId !== this.scenario.activeRulePackId) {
        this.advanceTime(5)
        if (this.phase !== 'playing') return
        this.addLog('danger', '错误的名字与条件让屋内所有人同时看向了你。你勉强从门前退开。')
        this.changeSanity(-20)
        this.persist()
        return
      }
      if (this.matchingMajorClueCount < 3) {
        this.addLog('warning', '规律可能正确，但仍缺少最后一份能够相互印证的关键证据。')
        return
      }
      this.advanceTime(5)
      if (this.phase !== 'playing') return
      const pack = rulePacks[this.scenario.activeRulePackId]
      this.phase = 'won'
      const conclusion = `你说出了${npcs[pack.monsterId].name}的名字、触发条件和错误守则。${pack.truth}`
      if (this.sanity <= 35) {
        this.endingTitle = '门外仍有阴影'
        this.endingText = `${conclusion} 门锁终于显露出来。你走进天亮前的冷风，却发现自己已经想不起镜子里的脸。`
      } else if (this.sanity >= 70 && this.minute <= 23 * 60 + 15) {
        this.endingTitle = '你带着真相离开'
        this.endingText = `${conclusion} 房子还来不及抹去证据，正门便承认了你的答案。你在午夜前带着完整记忆离开。`
      } else {
        this.endingTitle = '正门承认了你'
        this.endingText = `${conclusion} 门锁第一次显露出来，天亮前的冷风从缝隙中灌入。`
      }
      this.clearSave()
    },

    die(title: string, text: string, revealHiddenRule = false) {
      if (this.phase !== 'playing') return
      this.phase = 'dead'
      this.deathCount += 1
      const reveal = revealHiddenRule && this.activeRulePack
        ? ` 本局真正规律：${this.activeRulePack.truth}`
        : ''
      if (revealHiddenRule && this.scenario && !this.observedRulePackIds.includes(this.scenario.activeRulePackId)) {
        this.observedRulePackIds.push(this.scenario.activeRulePackId)
      }
      const loopEnded = Boolean(this.scenario && this.deathCount >= this.scenario.deathLimit)
      this.endingTitle = loopEnded ? '轮回终止' : title
      this.endingText = loopEnded
        ? `${text}${reveal} 这一次，客房里的床铺没有再次留下你的体温。房子已经记住了你。`
        : `${text}${reveal}`
      this.persist()
    },

    retryCase() {
      if (!this.canRetryCase || !this.scenario) return
      const seed = this.scenario.seed
      const rememberedDeathCount = this.deathCount
      const rememberedRulePackIds = [...this.observedRulePackIds]
      const rememberedTruth = rememberedRulePackIds.includes(this.scenario.activeRulePackId)
        ? this.activeRulePack?.truth ?? ''
        : ''
      this.startNewGame(seed)
      this.deathCount = rememberedDeathCount
      this.observedRulePackIds = rememberedRulePackIds
      this.rulesBriefingPending = false
      if (rememberedTruth) {
        this.addLog('clue', `死亡残忆：${rememberedTruth}`)
      }
      this.persist()
    },

    resetToIntro() {
      Object.assign(this, createInitialState())
      this.clearSave()
    },
  },
})
