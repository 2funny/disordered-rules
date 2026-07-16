<script setup lang="ts">
import { houseRules } from '../game/content'

const emit = defineEmits<{
  confirm: []
}>()
</script>

<template>
  <div class="rules-briefing-backdrop">
    <article class="rules-briefing" role="dialog" aria-modal="true" aria-labelledby="rules-briefing-title">
      <header>
        <span>RESIDENT NOTICE · 17 HUAI'AN ROAD</span>
        <strong>入住前必须阅读</strong>
      </header>

      <div class="rules-briefing-copy">
        <p class="eyebrow">本案件开局信息</p>
        <h1 id="rules-briefing-title">住户守则</h1>
        <p class="rules-briefing-intro">
          这张纸被压在客房床边。违反仍然有效的条目会立即死亡，请在行动前确认请求的类型。
        </p>

        <ol class="rules-briefing-list">
          <li v-for="rule in houseRules" :key="rule.id">{{ rule.text }}</li>
        </ol>

        <div class="rules-briefing-warning">
          <strong>注意：其中一条可能经过伪造。</strong>
          <span>调查书房中的记录，才能判断哪一条不可信。</span>
        </div>

        <div class="rules-briefing-responses">
          <span>面对住户时，你只能选择</span>
          <div><b>同意</b><b>沉默</b><b>拒绝</b></div>
        </div>

        <button class="primary-button" type="button" autofocus @click="emit('confirm')">
          记住守则，开始调查
        </button>
      </div>
    </article>
  </div>
</template>
