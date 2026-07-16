<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useGameStore } from '../game/store'

const game = useGameStore()
const { formattedTime, remainingTime, sanity, inventory, scenario } = storeToRefs(game)
const sanityLabel = computed(() => sanity.value > 65 ? '清醒' : sanity.value > 35 ? '动摇' : '濒临崩溃')
</script>

<template>
  <section class="panel status-panel" aria-labelledby="status-title">
    <div class="panel-heading">
      <h2 id="status-title">当前状态</h2>
      <span v-if="scenario">案件 #{{ scenario.seed }}</span>
    </div>
    <div class="time-display">
      <span>当前时间</span>
      <strong>{{ formattedTime }}</strong>
      <small>距离午夜 {{ remainingTime }}</small>
    </div>
    <div class="sanity-row">
      <div><span>理智</span><strong>{{ sanityLabel }}</strong></div>
      <div class="meter" :aria-label="`理智值 ${sanity}`">
        <span :style="{ width: `${sanity}%` }"></span>
      </div>
      <small>{{ sanity }} / 100</small>
    </div>
    <div class="inventory-block">
      <span>随身物品</span>
      <p v-if="inventory.length === 0">空</p>
      <ul v-else>
        <li v-for="item in inventory" :key="item">{{ item }}</li>
      </ul>
    </div>
  </section>
</template>
