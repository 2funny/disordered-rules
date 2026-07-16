<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import EventLog from './EventLog.vue'
import MemoryMap from './MemoryMap.vue'
import NotebookPanel from './NotebookPanel.vue'
import ScenePanel from './ScenePanel.vue'
import StatusPanel from './StatusPanel.vue'
import { useGameStore } from '../game/store'

const notebookOpen = ref(false)
const game = useGameStore()
const { discoveredClueIds, hasRulebook } = storeToRefs(game)
</script>

<template>
  <section class="game-screen">
    <header class="game-header">
      <div>
        <span class="chapter-number">第一章</span>
        <strong>槐安路17号</strong>
      </div>
      <button
        v-if="discoveredClueIds.length > 0 || hasRulebook"
        class="notebook-button"
        type="button"
        @click="notebookOpen = true"
      >
        调查笔记
      </button>
    </header>

    <div class="game-layout">
      <aside class="left-rail">
        <MemoryMap />
        <StatusPanel />
      </aside>
      <div class="main-stage">
        <ScenePanel />
        <EventLog />
      </div>
    </div>

    <NotebookPanel :open="notebookOpen" @close="notebookOpen = false" />
  </section>
</template>
