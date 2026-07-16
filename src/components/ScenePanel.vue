<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { npcs } from '../game/content'
import { useGameStore } from '../game/store'
import type { DialogueChoice, InspectionDiscovery, NpcId } from '../game/types'

const emit = defineEmits<{
  discover: [discovery: InspectionDiscovery]
}>()

const game = useGameStore()
const {
  currentRoom,
  sanity,
  inspectedIds,
  visibleNpcIds,
  ruleProgress,
  npcConversationCounts,
  knockPending,
} = storeToRefs(game)
const roomDescription = computed(() => sanity.value <= 35 ? currentRoom.value.lowSanityDescription : currentRoom.value.description)

const choices: { id: DialogueChoice; label: string }[] = [
  { id: 'agree', label: '同意' },
  { id: 'silent', label: '沉默' },
  { id: 'refuse', label: '拒绝' },
]

function currentRequest(npcId: NpcId): string {
  return game.getCurrentNpcRequest(npcId).text
}

function talk(npcId: NpcId, choice: DialogueChoice): void {
  game.talkTo(npcId, choice)
}

function inspect(searchableId: string): void {
  const discovery = game.inspect(searchableId)
  if (discovery) emit('discover', discovery)
}
</script>

<template>
  <section class="scene-panel" :class="{ unstable: sanity <= 35 }">
    <div class="room-kicker">{{ currentRoom.floor }}F · 当前区域</div>
    <h1>{{ currentRoom.name }}</h1>
    <p class="room-description">{{ roomDescription }}</p>

    <article v-if="knockPending" class="urgent-event">
      <small>即时事件 · 其他行动暂时不可用</small>
      <h2>咚。咚。咚。咚。</h2>
      <p>敲门声来自你当前所在房间的门外。第四声之后，门把手开始缓慢转动。</p>
      <div>
        <button type="button" @click="game.resolveKnock(false)">保持安静，不开门</button>
        <button class="danger-choice" type="button" @click="game.resolveKnock(true)">打开房门确认</button>
      </div>
    </article>

    <template v-else>
      <div v-if="visibleNpcIds.length" class="npc-list">
        <article v-for="npcId in visibleNpcIds" :key="npcId" class="npc-card">
          <div class="npc-identity">
            <span class="npc-silhouette" aria-hidden="true">{{ npcs[npcId].name.slice(0, 1) }}</span>
            <div><small>{{ npcs[npcId].role }}</small><h2>{{ npcs[npcId].name }}</h2></div>
            <span class="conversation-stage">第 {{ npcConversationCounts[npcId] + 1 }} 次交谈</span>
          </div>
          <p>{{ npcs[npcId].description }} {{ npcs[npcId].opening }}</p>
          <blockquote>{{ currentRequest(npcId) }}</blockquote>
          <div class="dialogue-choices" :aria-label="`回应${npcs[npcId].name}`">
            <button v-for="choice in choices" :key="choice.id" type="button" @click="talk(npcId, choice.id)">
              {{ choice.label }}
            </button>
          </div>
        </article>
      </div>
      <p v-else class="empty-room">这里暂时没有其他人。</p>

      <div class="scene-actions">
        <div class="action-group">
          <h2>调查</h2>
          <button
            v-for="item in currentRoom.searchables"
            :key="item.id"
            type="button"
            :disabled="inspectedIds.includes(item.id)"
            @click="inspect(item.id)"
          >
            <span>{{ item.label }}</span><small>{{ inspectedIds.includes(item.id) ? '已调查' : '+10分钟' }}</small>
          </button>
          <button
            v-if="currentRoom.id === 'masterBedroom' && ruleProgress.carryingDoll"
            class="special-action"
            type="button"
            @click="game.returnDoll"
          >
            <span>将布娃娃放回玩具箱</span><small>特殊行动</small>
          </button>
        </div>

        <div class="action-group">
          <h2>移动</h2>
          <button v-for="exit in currentRoom.exits" :key="exit.roomId" type="button" @click="game.moveTo(exit.roomId)">
            <span>{{ exit.label }}</span><small>+5分钟</small>
          </button>
          <button type="button" @click="game.wait"><span>原地等待</span><small>+10分钟 / 理智下降</small></button>
        </div>
      </div>
    </template>
  </section>
</template>
