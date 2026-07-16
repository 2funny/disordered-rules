<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { nextTick, ref, watch } from 'vue'
import { useGameStore } from '../game/store'
import HorrorMark from './HorrorMark.vue'

const game = useGameStore()
const { logs } = storeToRefs(game)
const logElement = ref<HTMLElement | null>(null)

function formatTime(minute: number): string {
  const normalized = minute % (24 * 60)
  return `${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`
}

watch(() => logs.value.length, async () => {
  await nextTick()
  logElement.value?.scrollTo({ top: logElement.value.scrollHeight, behavior: 'smooth' })
})
</script>

<template>
  <section class="event-log" aria-labelledby="event-log-title">
    <h2 id="event-log-title">行动记录</h2>
    <div ref="logElement" class="event-log-scroll" aria-live="polite">
      <p v-for="entry in logs" :key="entry.id" :class="`tone-${entry.tone}`">
        <time>{{ formatTime(entry.minute) }}</time>
        <span class="log-message">
          <HorrorMark v-if="entry.tone === 'danger'" />
          <span>{{ entry.text }}</span>
        </span>
      </p>
    </div>
  </section>
</template>
