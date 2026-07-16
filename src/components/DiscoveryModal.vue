<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import type { InspectionDiscovery } from '../game/types'

defineProps<{
  discovery: InspectionDiscovery
}>()

const emit = defineEmits<{
  close: []
}>()

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div class="discovery-backdrop" @click.self="emit('close')">
    <article class="discovery-modal" role="dialog" aria-modal="true" aria-labelledby="discovery-title">
      <header>
        <span>INSPECTION RECORD</span>
        <button type="button" aria-label="关闭发现弹窗" @click="emit('close')">关闭</button>
      </header>

      <div class="discovery-artifact" :class="`artifact-${discovery.visual}`" aria-hidden="true">
        <div class="artifact-shape"><span class="artifact-detail"></span></div>
      </div>

      <div class="discovery-copy">
        <small>调查发现</small>
        <h2 id="discovery-title">{{ discovery.actionLabel }}</h2>
        <p class="discovery-observation">{{ discovery.observation }}</p>

        <section v-if="discovery.evidenceTitle" class="discovery-evidence">
          <span>已记录线索</span>
          <h3>{{ discovery.evidenceTitle }}</h3>
          <p>{{ discovery.evidenceContent }}</p>
        </section>
        <p v-else class="discovery-empty">没有发现能够记录的新线索。</p>

        <button class="discovery-continue" type="button" autofocus @click="emit('close')">
          {{ discovery.evidenceTitle ? '记录并继续' : '继续调查' }}
        </button>
      </div>
    </article>
  </div>
</template>
