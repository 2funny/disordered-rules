import { defineStore } from 'pinia'
import {
  clues,
  FINAL_DEADLINE_MINUTE,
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
  NpcId,
  PersistedGameState,
  RoomId,
  RuleVerdict,
  ScenarioDefinition,
} from './types'

const SAVE_KEY = 'strange-house-save-v2'
const KNOCK_MINUTE = 22 * 60 + 30
const npcIds = Object.keys(npcs) as NpcId[]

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

function createInitialState(): PersistedGameState {
  return {
    version: 2,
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
      conversationRooms: [],
      carryingDoll: false,
      dollReturned: false,
    },
    observedRulePackIds: [],
    npcConversationCounts: { maid: 0, oldMan: 0, girl: 0 },
    hasRulebook: false,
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
  return typeof value === 'object' && value !== null && 'version' in value && value.version === 2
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
  },

  actions: {
    startNewGame(seed = Date.now()) {
      Object.assign(this, createInitialState())
      this.scenario = createScenario(seed)
      this.phase = 'playing'
      this.addLog('normal', '你在陌生的客房醒来。墙内的时钟刚走过八点半，正门方向传来锁舌滑动的声音。')
      this.addLog('warning', '必须在午夜前找出怪物规律。住户守则也未必全部可信。')
      this.persist()
    },

    loadSavedGame(): boolean {
      try {
        const raw = localStorage.getItem(SAVE_KEY)
        if (!raw) return false
        const parsed: unknown = JSON.parse(raw)
        if (!isPersistedState(parsed)) return false
        Object.assign(this, parsed)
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
        localStorage.removeItem('strange-house-save-v1')
      }
    },

    addLog(tone: GameLogEntry['tone'], text: string, minute?: number) {
      const logMinute = minute ?? this.minute
      this.logs.push({ id: this.nextLogId, minute: logMinute, tone, text })
      this.nextLogId += 1
      if (this.logs.length > 100) this.logs.shift()
    },

    moveTo(roomId: RoomId) {
      if (this.phase !== 'playing' || this.knockPending) return
      const exit = rooms[this.currentRoomId].exits.find((candidate) => candidate.roomId === roomId)
      if (!exit) return
      const completionMinute = this.minute + 5
      this.currentRoomId = roomId
      if (!this.visitedRoomIds.includes(roomId)) this.visitedRoomIds.push(roomId)
      this.addLog('normal', `你来到${rooms[roomId].name}。`, completionMinute)
      this.advanceTime(5)
    },

    inspect(searchableId: string) {
      if (this.phase !== 'playing' || this.knockPending || this.inspectedIds.includes(searchableId)) return
      const searchable = rooms[this.currentRoomId].searchables.find((candidate) => candidate.id === searchableId)
      if (!searchable || !this.scenario) return
      const completionMinute = this.minute + 10
      this.inspectedIds.push(searchableId)
      this.addLog('normal', searchable.description, completionMinute)

      if (searchableId === 'study-register') {
        this.hasRulebook = true
        this.falseRuleDiscovered = true
        const falseRuleIndex = houseRules.findIndex((rule) => rule.id === this.scenario!.falseHouseRuleId)
        const falseRule = houseRules[falseRuleIndex]
        this.addLog(
          'clue',
          `发现《守则校订记录》：第${falseRuleIndex + 1}条“${falseRule?.text ?? ''}”旁盖着今晚作废的红章。`,
          completionMinute,
        )
      }

      const clueId = this.scenario.cluePlacements[searchableId]
      if (clueId && !this.discoveredClueIds.includes(clueId)) {
        this.discoveredClueIds.push(clueId)
        this.addLog('clue', `发现线索《${clues[clueId].title}》：${clues[clueId].content}`, completionMinute)
      }

      if (searchableId === 'east-mirror' && this.scenario.falseHouseRuleId !== 'rule-mirror') {
        this.addLog('danger', '镜布落地后，镜中的你没有同步转身。你违反了一条仍然有效的守则。', completionMinute)
        this.changeSanity(-16)
      }
      if (searchable.sanityCost) this.changeSanity(-searchable.sanityCost)
      this.advanceTime(10)
    },

    talkTo(npcId: NpcId, choice: DialogueChoice) {
      if (this.phase !== 'playing' || this.knockPending || !this.scenario || !this.visibleNpcIds.includes(npcId)) return
      const npc = npcs[npcId]
      const conversationCount = this.npcConversationCounts[npcId]
      const request = npc.requests[Math.min(conversationCount, npc.requests.length - 1)] ?? npc.requests[0] ?? ''
      const completionMinute = this.minute + 5
      const choiceText: Record<DialogueChoice, string> = {
        agree: '你表示同意。',
        refuse: '你明确拒绝。',
        question: '你没有回答，反而追问了对方。',
        ignore: '你保持沉默，移开了视线。',
      }
      this.addLog('normal', `${npc.name}：${request} ${choiceText[choice]}`, completionMinute)
      this.npcConversationCounts[npcId] += 1

      if (npcId === 'maid' && choice !== 'agree' && this.scenario.falseHouseRuleId !== 'rule-maid') {
        this.addLog('danger', '墙内传来餐具碰撞声。房子不喜欢你拒绝女佣，但这并不代表她值得相信。', completionMinute)
        this.changeSanity(-8)
      }
      if (npcId === 'oldMan' && conversationCount === 0 && choice === 'agree' && this.scenario.falseHouseRuleId !== 'rule-name') {
        this.addLog('danger', '你说出“客房”时，走廊尽头有人用你的声音重复了一遍。', completionMinute)
        this.changeSanity(-12)
      }

      const result = evaluateDialogueRule({
        activeRulePackId: this.scenario.activeRulePackId,
        npcId,
        roomId: this.currentRoomId,
        choice,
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
      if (result.deathText && this.phase === 'playing') this.die('规则成立', result.deathText)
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
          this.addLog('danger', '门外站着一个没有五官的人。它替你关上门，却带走了一部分记忆。', completionMinute)
          this.changeSanity(-25)
        }
      } else {
        this.addLog('normal', '你没有回应。第四次敲门后，门外的东西慢慢离开了。', completionMinute)
      }
      this.advanceTime(5)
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

    advanceTime(amount: number) {
      if (this.phase !== 'playing' || !this.scenario) return
      const previousMinute = this.minute
      const previousNpcIds = getNpcIdsAtRoom(this.scenario, previousMinute, this.currentRoomId)
      this.minute += amount
      if (amount >= 10) this.changeSanity(-1)
      if (this.phase !== 'playing') return

      const currentNpcIds = getNpcIdsAtRoom(this.scenario, this.minute, this.currentRoomId)
      previousNpcIds.filter((id) => !currentNpcIds.includes(id)).forEach((id) => {
        this.addLog('normal', `${npcs[id].name}没有告别，转眼便不在房间里了。`)
      })
      currentNpcIds.filter((id) => !previousNpcIds.includes(id)).forEach((id) => {
        this.addLog('warning', `身后的门轻响了一声。${npcs[id].name}进入了${rooms[this.currentRoomId].name}。`)
      })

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
        this.die('逾期未还', timedDeath)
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
      this.endingTitle = '正门承认了你'
      this.endingText = `你说出了${npcs[pack.monsterId].name}的名字、触发条件和错误守则。${pack.truth} 门锁第一次显露出来，天亮前的冷风从缝隙中灌入。`
      this.clearSave()
    },

    die(title: string, text: string) {
      this.phase = 'dead'
      this.endingTitle = title
      const reveal = this.activeRulePack ? ` 本局真正规律：${this.activeRulePack.truth}` : ''
      this.endingText = `${text}${reveal}`
      this.clearSave()
    },

    resetToIntro() {
      Object.assign(this, createInitialState())
      this.clearSave()
    },
  },
})
