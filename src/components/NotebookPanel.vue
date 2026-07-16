<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import {
  deductionConditionOptions,
  deductionTriggerOptions,
  houseRules,
  npcs,
} from '../game/content'
import { useGameStore } from '../game/store'
import type { DeductionCondition, DeductionTrigger, NpcId, RuleVerdict } from '../game/types'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const game = useGameStore()
const {
  discoveredClues,
  discoveredClueIds,
  inspectedIds,
  visitedRoomIds,
  observedRulePackIds,
  hasRulebook,
  falseRuleDiscovered,
  falseRuleCorrectlyMarked,
  houseRuleVerdicts,
  deductionDraft,
  deductionReady,
  matchingMajorClueCount,
  currentRoomId,
  scenario,
} = storeToRefs(game)

const verdictLabels: Record<RuleVerdict, string> = {
  unknown: '未判断', trusted: '可信', suspicious: '可疑', false: '判定为假',
}
const falseRuleIndex = computed(() => houseRules.findIndex((rule) => rule.id === scenario.value?.falseHouseRuleId))
const falseRule = computed(() => houseRules[falseRuleIndex.value])
const totalClueCount = computed(() => discoveredClueIds.value.length + (falseRuleDiscovered.value ? 1 : 0))
const hasCompleteDeduction = computed(() => Boolean(
  deductionDraft.value.npcId
  && deductionDraft.value.trigger
  && deductionDraft.value.condition,
))

function selectNpc(event: Event): void {
  game.setDeductionNpc((event.target as HTMLSelectElement).value as NpcId)
}

function selectTrigger(event: Event): void {
  game.setDeductionTrigger((event.target as HTMLSelectElement).value as DeductionTrigger)
}

function selectCondition(event: Event): void {
  game.setDeductionCondition((event.target as HTMLSelectElement).value as DeductionCondition)
}

function attemptEscape(): void {
  game.attemptEscape()
  if (game.phase !== 'playing') emit('close')
}
</script>

<template>
  <div v-if="open" class="notebook-backdrop" @click.self="emit('close')">
    <aside class="notebook" role="dialog" aria-modal="true" aria-labelledby="notebook-title">
      <header>
        <div><span>INVESTIGATION NOTES</span><h1 id="notebook-title">调查笔记</h1></div>
        <button type="button" aria-label="关闭调查笔记" @click="emit('close')">关闭</button>
      </header>

      <section>
        <div class="notebook-section-title"><h2>住户守则</h2><span>{{ hasRulebook ? '点击标签改变判断' : '尚未获得' }}</span></div>
        <div v-if="!hasRulebook" class="notebook-locked-block">
          守则不在你身上。书房中也许保存着住户使用过的版本。
        </div>
        <template v-else>
          <ol class="house-rules">
            <li v-for="rule in houseRules" :key="rule.id">
              <p>{{ rule.text }}</p>
              <button :class="`verdict-${houseRuleVerdicts[rule.id]}`" type="button" @click="game.cycleRuleVerdict(rule.id)">
                {{ verdictLabels[houseRuleVerdicts[rule.id] ?? 'unknown'] }}
              </button>
            </li>
          </ol>
          <article v-if="falseRuleDiscovered && falseRule" class="rule-proof">
            <strong>守则校订记录</strong>
            <p>第{{ falseRuleIndex + 1 }}条旁盖着“今晚作废”的红章。你仍需在上方将它标记为假。</p>
          </article>
        </template>
      </section>

      <section>
        <div class="notebook-section-title"><h2>已发现线索</h2><span>{{ totalClueCount }}份</span></div>
        <div v-if="discoveredClues.length" class="clue-list">
          <article v-for="clue in discoveredClues" :key="clue.id">
            <h3>{{ clue.title }}</h3><p>{{ clue.content }}</p>
          </article>
        </div>
        <p v-else class="notebook-empty">尚未发现可以记录的线索。</p>
      </section>

      <section class="deduction-section">
        <div class="notebook-section-title"><h2>最终推断</h2><span>{{ deductionReady ? '可以整理结论' : '调查链未闭合' }}</span></div>
        <div v-if="!deductionReady" class="deduction-locked">
          <strong>正门只接受经过完整验证的结论。</strong>
          <p>文字证据、亲身观察和守则校订缺一不可。</p>
          <div class="deduction-progress">
            <span :class="{ complete: inspectedIds.includes('front-door') }">检查正门</span>
            <span :class="{ complete: discoveredClueIds.length >= 5 }">线索 {{ Math.min(discoveredClueIds.length, 5) }} / 5</span>
            <span :class="{ complete: visitedRoomIds.includes('masterBedroom') }">抵达主卧</span>
            <span :class="{ complete: observedRulePackIds.length > 0 }">观察规则异常</span>
            <span :class="{ complete: falseRuleCorrectlyMarked }">识别错误守则</span>
          </div>
        </div>
        <template v-else>
          <p class="deduction-intro">不要选择一条现成答案。根据证据，自己补全这句话：</p>
          <div class="deduction-sentence">
            <label>
              <span>真正的异常住户是</span>
              <select :value="deductionDraft.npcId ?? ''" @change="selectNpc">
                <option value="" disabled>选择住户</option>
                <option v-for="npc in npcs" :key="npc.id" :value="npc.id">{{ npc.name }}</option>
              </select>
            </label>
            <label>
              <span>危险由这个行为触发</span>
              <select :value="deductionDraft.trigger ?? ''" @change="selectTrigger">
                <option value="" disabled>选择触发行为</option>
                <option v-for="option in deductionTriggerOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
              </select>
            </label>
            <label>
              <span>真正成立的条件是</span>
              <select :value="deductionDraft.condition ?? ''" @change="selectCondition">
                <option value="" disabled>选择成立条件</option>
                <option v-for="option in deductionConditionOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
              </select>
            </label>
          </div>
          <p
            v-if="hasCompleteDeduction"
            class="deduction-evidence"
            :class="{ complete: matchingMajorClueCount >= 3 }"
          >
            当前组合的关键证据 <strong>{{ matchingMajorClueCount }} / 3</strong>
            <span v-if="matchingMajorClueCount < 3">，还需继续调查。</span>
          </p>
          <p v-else class="deduction-evidence">
            完成三个选项后，将显示当前组合对应的关键证据数量。
          </p>
          <button class="submit-deduction" type="button" @click="attemptEscape">
            {{ currentRoomId === 'livingRoom' ? '向正门陈述完整规律' : '需要前往客厅正门' }}
          </button>
        </template>
      </section>
    </aside>
  </div>
</template>
