<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { rooms } from '../game/content'
import { useGameStore } from '../game/store'
import type { RoomDefinition } from '../game/types'

const game = useGameStore()
const { currentRoomId, visitedRoomIds } = storeToRefs(game)
const visitedRooms = computed(() => visitedRoomIds.value.map((id) => rooms[id]))

function roomsOnFloor(floor: 1 | 2): RoomDefinition[] {
  return visitedRooms.value.filter((room) => room.floor === floor)
}
</script>

<template>
  <section class="panel map-panel" aria-labelledby="map-title">
    <div class="panel-heading">
      <h2 id="map-title">记忆地图</h2>
      <span>仅记录去过的地方</span>
    </div>
    <div v-for="floor in ([2, 1] as const)" :key="floor" class="floor-map">
      <span class="floor-label">{{ floor }}F</span>
      <div class="map-grid">
        <div
          v-for="room in roomsOnFloor(floor)"
          :key="room.id"
          class="map-room"
          :class="[`room-${room.id}`, { current: room.id === currentRoomId }]"
          :style="{
            gridColumn: `${room.mapPosition.x + 1} / span ${room.mapPosition.width}`,
            gridRow: `${room.mapPosition.y + 1} / span ${room.mapPosition.height}`,
          }"
        >
          {{ room.name.replace('一楼', '').replace('二楼', '') }}
        </div>
      </div>
    </div>
  </section>
</template>
