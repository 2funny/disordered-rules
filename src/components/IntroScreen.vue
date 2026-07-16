<script setup lang="ts">
import { computed, ref } from 'vue'
import { hasSavedGame, useGameStore } from '../game/store'

const game = useGameStore()
const seedInput = ref('')
const hasSave = ref(hasSavedGame())
const parsedSeed = computed(() => {
  const value = Number.parseInt(seedInput.value, 10)
  return Number.isFinite(value) ? value : undefined
})

function start(): void {
  game.startNewGame(parsedSeed.value)
}

function continueGame(): void {
  if (!game.loadSavedGame()) hasSave.value = false
}
</script>

<template>
  <section class="intro-screen">
    <div class="intro-rule" aria-hidden="true">住户守则 · 第六条已被撕去</div>
    <div class="intro-content">
      <p class="eyebrow">规则推理生存游戏</p>
      <h1>失序<span>规则</span></h1>
      <div class="intro-chapter">
        <span>第一章</span>
        <strong>槐安路17号</strong>
      </div>
      <p class="intro-lead">
        你在一栋陌生住宅中醒来。正门没有锁孔，住户各自遵守着不同的规则——其中一个并不是人。
      </p>

      <div class="intro-objective">
        <span>今晚的目标</span>
        <strong>在 00:00 前找出怪物的杀人规律，让正门承认你的答案。</strong>
      </div>

      <ul class="intro-features">
        <li>只能看见当前房间</li>
        <li>每次行动都会推进时间</li>
        <li>新案件随机生成，死亡重试时规律不变</li>
      </ul>

      <div class="intro-actions">
        <button class="primary-button" type="button" @click="start">开始新的调查</button>
        <button v-if="hasSave" class="ghost-button" type="button" @click="continueGame">继续上次调查</button>
      </div>

      <details class="seed-control">
        <summary>使用指定案件编号</summary>
        <label>
          案件编号
          <input v-model="seedInput" inputmode="numeric" placeholder="留空则随机生成" />
        </label>
      </details>
    </div>
    <p class="intro-footnote">DISORDERED RULES · CHAPTER 01</p>
  </section>
</template>
