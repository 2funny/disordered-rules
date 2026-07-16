<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useGameStore } from '../game/store'

const game = useGameStore()
const { phase, endingTitle, endingText, scenario } = storeToRefs(game)
</script>

<template>
  <section class="ending-screen" :class="phase">
    <p class="eyebrow">{{ phase === 'won' ? '调查完成' : '调查终止' }}</p>
    <h1>{{ endingTitle }}</h1>
    <p>{{ endingText }}</p>
    <div v-if="scenario" class="case-stamp">案件编号 #{{ scenario.seed }}</div>
    <div class="ending-actions">
      <button class="primary-button" type="button" @click="game.startNewGame()">生成新案件</button>
      <button class="ghost-button" type="button" @click="game.resetToIntro">返回标题</button>
    </div>
  </section>
</template>
