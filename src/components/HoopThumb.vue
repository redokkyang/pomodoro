<template>
  <canvas ref="canvas" :aria-label="pattern.name" height="300" role="img" width="300"></canvas>
</template>

<script setup>
import { onMounted, useTemplateRef } from 'vue'
import { createThread, drawFabric, drawHoop, drawStitch, loadPattern } from '@/embroidery/draw'

const props = defineProps({
  // 圖樣
  pattern: { type: Object, required: true },
  // 繡到哪裡，0 ~ 1
  progress: { type: Number, default: 1 },
})

const canvas = useTemplateRef('canvas')

onMounted(async () => {
  const { cloth, photo, hoop } = await loadPattern(props.pattern)
  // 圖片下載好之前，視窗可能已經關掉了
  if (!canvas.value) return

  const ctx = canvas.value.getContext('2d')
  ctx.scale(0.3, 0.3)
  if (props.progress >= 1) {
    drawFabric(ctx, photo)
  } else {
    const { stitches } = props.pattern
    const count = Math.floor(stitches.length * props.progress)
    const thread = createThread(ctx, photo)
    drawFabric(ctx, cloth)
    for (const stitch of stitches.slice(0, count)) drawStitch(ctx, stitch, thread)
  }
  drawHoop(ctx, hoop)
})
</script>

<style scoped>
canvas {
  display: block;
  width: 100%;
}
</style>
