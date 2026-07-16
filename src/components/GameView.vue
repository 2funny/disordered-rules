<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import EventLog from './EventLog.vue'
import DiscoveryModal from './DiscoveryModal.vue'
import MemoryMap from './MemoryMap.vue'
import NotebookPanel from './NotebookPanel.vue'
import RulesBriefingModal from './RulesBriefingModal.vue'
import ScenePanel from './ScenePanel.vue'
import StatusPanel from './StatusPanel.vue'
import { useGameStore } from '../game/store'
import type { InspectionDiscovery } from '../game/types'

const notebookOpen = ref(false)
const discovery = ref<InspectionDiscovery | null>(null)
const game = useGameStore()
const { discoveredClueIds, hasRulebook, rulesBriefingPending } = storeToRefs(game)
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
        <ScenePanel @discover="discovery = $event" />
      </div>
      <aside class="log-rail">
        <EventLog />
      </aside>
    </div>

    <NotebookPanel :open="notebookOpen" @close="notebookOpen = false" />
    <DiscoveryModal v-if="discovery" :discovery="discovery" @close="discovery = null" />
    <RulesBriefingModal v-if="rulesBriefingPending" @confirm="game.acknowledgeRulesBriefing" />
  </section>
</template>
