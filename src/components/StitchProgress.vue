<template>
  <div class="progress">
    <span class="name">{{ pattern.name }}：{{ partName }}</span>

    <div class="parts">
      <div v-for="part in parts" :key="part.name" class="part">
        <div class="thread" :style="{ width: part.percent + '%' }"></div>
      </div>
    </div>

    <span class="percent">{{ percent }}%</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  // 圖樣
  pattern: { type: Object, required: true },
  // 繡到哪裡，0 ~ 1
  progress: { type: Number, required: true },
})

const percent = computed(() => Math.floor(props.progress * 100))

// 進度換算成第幾針
const stitchIndex = computed(() => props.progress * props.pattern.stitches.length)

// 每個段落各自完成多少
const parts = computed(() => {
  const { parts, stitches } = props.pattern
  return parts.map((part, i) => {
    // 這一段到下一段開始為止，最後一段到最後一針
    const end = parts[i + 1]?.from ?? stitches.length
    const done = (stitchIndex.value - part.from) / (end - part.from)
    return { name: part.name, percent: Math.max(0, Math.min(1, done)) * 100 }
  })
})

// 正在繡的段落，就是第一個還沒完成的
const partName = computed(() => {
  return parts.value.find((part) => part.percent < 100)?.name ?? '繡好了'
})
</script>

<style scoped>
.progress {
  display: flex;
  align-items: center;
  gap: 16px;
}

.name {
  min-width: 11em;
}

.percent {
  min-width: 2.6em;
  font-size: 22px;
  text-align: right;
}

.parts {
  display: flex;
  flex: 1;
  gap: 8px;
}

.part {
  flex: 1;
  border-radius: 5px;
  background: repeating-linear-gradient(90deg, #dccfb1 0 10px, transparent 10px 14px);
}

/* 縫線會慢慢變長 */
.thread {
  height: 10px;
  border-radius: 5px;
  background: repeating-linear-gradient(
    90deg,
    rgb(var(--v-theme-primary)) 0 10px,
    transparent 10px 14px
  );
  transition: width 0.6s ease;
}

@media (max-width: 700px) {
  .progress {
    flex-wrap: wrap;
    gap: 4px 10px;
  }

  .name {
    flex: 1;
  }

  .parts {
    flex-basis: 100%;
    order: 1;
  }
}
</style>
