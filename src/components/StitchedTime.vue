<template>
  <canvas ref="canvas" :aria-label="text" role="timer"></canvas>
</template>

<script setup>
import { useResizeObserver } from '@vueuse/core'
import { onMounted, useTemplateRef, watch } from 'vue'
import { drawTime, loadDigitFont } from '@/embroidery/digits'

const props = defineProps({
  // 要繡的時間，例如 25:00
  text: { type: String, required: true },
  // 圖樣，數字的顏色跟著圖樣換
  pattern: { type: Object, required: true },
})

const canvas = useTemplateRef('canvas')

function draw() {
  // 高解析度的螢幕要畫大一點才不會模糊
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const width = Math.round(canvas.value.clientWidth * ratio)
  if (!width) return
  if (canvas.value.width !== width) {
    canvas.value.width = width
    canvas.value.height = Math.round((width * 150) / 430)
  }
  const ctx = canvas.value.getContext('2d')
  ctx.setTransform(width / 430, 0, 0, width / 430, 0, 0)
  drawTime(ctx, props.text, props.pattern)
}

watch(() => [props.text, props.pattern], draw, { flush: 'post' })
useResizeObserver(canvas, draw)

onMounted(async () => {
  draw()
  try {
    await loadDigitFont()
    draw()
  } catch {
    // 沒有網路時下載不到字型，就用電腦裡的字型
  }
})
</script>

<style scoped>
canvas {
  display: block;
  width: 100%;
  max-width: 430px;
  aspect-ratio: 430 / 150;
}
</style>
