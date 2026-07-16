<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useGameStore } from '../game/store'
import HorrorMark from './HorrorMark.vue'

const game = useGameStore()
const { phase, endingTitle, endingText, scenario, deathCount, canRetryCase } = storeToRefs(game)
</script>

<template>
  <section class="ending-screen" :class="phase">
    <p class="eyebrow">{{ phase === 'won' ? '调查完成' : '调查终止' }}</p>
    <HorrorMark v-if="phase === 'dead'" class="ending-blood-mark" />
    <h1>{{ endingTitle }}</h1>
    <p>{{ endingText }}</p>
    <div v-if="scenario" class="case-stamp">案件编号 #{{ scenario.seed }}</div>
    <div v-if="phase === 'dead'" class="case-stamp">已留下 {{ deathCount }} 道死亡痕迹</div>
    <div class="ending-actions">
      <button v-if="canRetryCase" class="primary-button" type="button" @click="game.retryCase">
        重试本案件 · 规律不变
      </button>
      <button class="primary-button" type="button" @click="game.startNewGame()">生成新案件</button>
      <button class="ghost-button" type="button" @click="game.resetToIntro">返回标题</button>
    </div>
  </section>
</template>
