<script setup lang="ts">
import { storeToRefs } from 'pinia'
import EndingScreen from './components/EndingScreen.vue'
import GameView from './components/GameView.vue'
import IntroScreen from './components/IntroScreen.vue'
import { useGameStore } from './game/store'

const game = useGameStore()
const { phase } = storeToRefs(game)
</script>

<template>
  <main class="app-shell">
    <IntroScreen v-if="phase === 'intro'" />
    <GameView v-else-if="phase === 'playing'" />
    <EndingScreen v-else />
  </main>
</template>
