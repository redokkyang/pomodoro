<template>
  <base-dialog v-model="open" title="我的繡布牆">
    <p v-if="list.works.length === 0">繡好第一幅，就會掛在這裡。</p>

    <div v-else class="grid">
      <figure v-for="work in list.works" :key="work.id">
        <hoop-thumb
          :pattern="getPattern(work.embroidery.patternId)"
          :progress="work.embroidery.progress"
        />

        <figcaption>
          {{ work.text }}
          <span v-if="work.finishedAt">{{ formatDate(work.finishedAt) }}</span>
        </figcaption>
      </figure>
    </div>
  </base-dialog>
</template>

<script setup>
import BaseDialog from '@/components/BaseDialog.vue'
import HoopThumb from '@/components/HoopThumb.vue'
import { getPattern } from '@/embroidery/patterns'
import { useListStore } from '@/stores/list'

const list = useListStore()

const open = defineModel({ type: Boolean })

function formatDate(time) {
  return new Date(time).toLocaleDateString('zh-TW', { month: 'long', day: 'numeric' })
}
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

figure {
  margin: 0;
  text-align: center;
}

figcaption {
  line-height: 1.5;
  overflow-wrap: anywhere;
}

figcaption span {
  display: block;
  font-size: 14px;
}
</style>
