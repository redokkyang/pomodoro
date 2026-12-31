<template>
  <div ref="box" :aria-label="label" class="hoop" :class="{ resting }" role="img">
    <!-- 三層畫布：布和繡好的線、繡框、會動的針 -->
    <canvas ref="base"></canvas>

    <canvas ref="frame"></canvas>

    <canvas ref="top"></canvas>
  </div>
</template>

<script setup>
import { useResizeObserver } from '@vueuse/core'
import { computed, onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import {
  createThread,
  drawFabric,
  drawHoop,
  drawRestingNeedle,
  drawSewingNeedle,
  drawStitch,
  loadPattern,
} from '@/embroidery/draw'

const props = defineProps({
  // 圖樣
  pattern: { type: Object, required: true },
  // 繡到哪裡，0 ~ 1
  progress: { type: Number, required: true },
  // 是不是正在繡，暫停和休息時是 false
  sewing: { type: Boolean, default: false },
  // 是不是正在休息，休息時繡框後面會有慢慢呼吸的光圈
  resting: { type: Boolean, default: false },
  // 從頭繡到尾要幾秒
  duration: { type: Number, required: true },
})

const box = useTemplateRef('box')
const base = useTemplateRef('base')
const frame = useTemplateRef('frame')
const top = useTemplateRef('top')

const label = computed(() => `${props.pattern.name}刺繡，完成 ${Math.floor(props.progress * 100)}%`)

// 這些值每個影格都會變，但畫面不是用 template 產生的，所以不需要用 ref
let size = 0 // canvas 的像素大小
let images = null // 圖案的三張圖片，還沒下載好是 null
let thread = null // 用繡好的圖片做成的線
let drawnCount = 0 // 已經畫了幾針
let shown = 0 // 目前畫面上的進度
let frameId = 0
let lastTime = 0

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 下載圖片，下載好才換上新的圖案
async function load() {
  const { pattern } = props
  const loaded = await loadPattern(pattern)
  // 下載時又換了別的圖案，或是已經離開頁面，就不用畫了
  if (pattern !== props.pattern || !base.value) return
  images = loaded
  thread = createThread(base.value.getContext('2d'), images.photo)
  shown = props.progress
  redraw()
}

// 整張重畫：換圖樣、改變大小、進度倒退時才需要
function redraw() {
  if (!size || !images) return
  const ctx = base.value.getContext('2d')
  ctx.clearRect(0, 0, 1000, 1000)
  drawFabric(ctx, images.cloth)

  const frameCtx = frame.value.getContext('2d')
  frameCtx.clearRect(0, 0, 1000, 1000)
  drawHoop(frameCtx, images.hoop)

  drawnCount = 0
  draw()
}

// 把畫面補到 shown 的進度，只畫新增的針
function draw() {
  if (!size || !images) return
  const { stitches } = props.pattern
  const position = shown * stitches.length
  const count = Math.min(stitches.length, Math.floor(position + 1e-6))
  if (count < drawnCount) {
    redraw()
    return
  }

  const baseCtx = base.value.getContext('2d')
  if (count === stitches.length && drawnCount < count) {
    // 全部繡完，直接換成完整的圖片
    drawFabric(baseCtx, images.photo)
    drawnCount = count
  }
  while (drawnCount < count) {
    drawStitch(baseCtx, stitches[drawnCount], thread)
    drawnCount++
  }

  const topCtx = top.value.getContext('2d')
  topCtx.clearRect(0, 0, 1000, 1000)
  if (props.sewing && !reducedMotion && count < stitches.length) {
    drawSewingNeedle(topCtx, stitches, count, position - count, thread)
  } else {
    drawRestingNeedle(topCtx, base.value)
  }
}

// 倒數一秒才更新一次，直接用會一格一格跳
// 所以每個影格往前推一點點，但不會超過下一秒的進度
function onFrame(now) {
  const seconds = (now - lastTime) / 1000
  lastTime = now
  const next = Math.min(shown + seconds / props.duration, props.progress + 1 / props.duration, 1)
  shown = Math.max(next, props.progress)
  draw()
  frameId = requestAnimationFrame(onFrame)
}

function stop() {
  cancelAnimationFrame(frameId)
  frameId = 0
}

// 開始或停止動畫
function update() {
  stop()
  if (props.sewing) {
    lastTime = performance.now()
    frameId = requestAnimationFrame(onFrame)
  } else {
    shown = props.progress
    draw()
  }
}

function resize() {
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const newSize = Math.min(1400, Math.round(box.value.clientWidth * ratio))
  if (!newSize || newSize === size) return
  size = newSize

  for (const canvas of [base.value, frame.value, top.value]) {
    canvas.width = canvas.height = size
    canvas.getContext('2d').setTransform(size / 1000, 0, 0, size / 1000, 0, 0)
  }
  redraw()
}

// flush: 'post' 代表等畫面更新完再執行
watch(() => props.pattern, load, { flush: 'post' })
watch(() => props.sewing, update, { flush: 'post' })
watch(
  () => props.progress,
  () => {
    // 正在繡的時候由 onFrame 處理，只有重新開始才需要歸零
    if (!props.sewing || props.progress < shown - 2 / props.duration) {
      shown = props.progress
      draw()
    }
  },
  { flush: 'post' },
)

useResizeObserver(box, resize)
onMounted(() => {
  shown = props.progress
  resize()
  update()
  load()
})
onUnmounted(stop)
</script>

<style scoped>
.hoop {
  position: relative;
  width: 100%;
  /* 高度扣掉下方的操作區，讓整個畫面不用捲動 */
  max-width: min(680px, 100svh - 190px);
  min-width: min(100%, 280px);
  aspect-ratio: 1;
  justify-self: end;
}

/* 休息時的光圈，8 秒一次，可以跟著慢慢吸氣、吐氣 */
.hoop::before {
  content: '';
  position: absolute;
  inset: 5%;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  opacity: 0;
  transition: opacity 1.2s ease;
}

.hoop.resting::before {
  opacity: 0.22;
  animation: breathe 8s ease-in-out infinite;
}

@keyframes breathe {
  50% {
    transform: scale(1.14);
  }
}

@media (max-width: 700px) {
  .hoop {
    max-width: 440px;
    justify-self: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hoop.resting::before {
    transform: scale(1.07);
    animation: none;
  }
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
