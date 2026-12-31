<template>
  <base-dialog v-model="open" title="換一張圖案">
    <div class="grid">
      <button
        v-for="pattern in PATTERNS"
        :key="pattern.id"
        :aria-pressed="pattern.id === embroidery.currentId"
        type="button"
        @click="select(pattern.id)"
      >
        <hoop-thumb :pattern="pattern" />
        {{ pattern.name }}
      </button>
    </div>
  </base-dialog>
</template>

<script setup>
import BaseDialog from '@/components/BaseDialog.vue'
import HoopThumb from '@/components/HoopThumb.vue'
import { PATTERNS } from '@/embroidery/patterns'
import { useEmbroideryStore } from '@/stores/embroidery'

const embroidery = useEmbroideryStore()

const open = defineModel({ type: Boolean })

// 時間不會重新計算，新的圖案會直接繡到目前的進度
function select(id) {
  embroidery.currentId = id
  open.value = false
}
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

button {
  padding: 8px;
  border: 0;
  border-radius: 14px;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

button:hover {
  background: #eee4cc;
}

button[aria-pressed='true'] {
  background: #e4d7b8;
}

button:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
}
</style>
