<template>
  <div class="page">
    <section class="table">
      <embroidery-hoop
        :duration="time.totalTime"
        :pattern="embroidery.currentPattern"
        :progress="hoopProgress"
        :resting="isCounting && time.isBreakTime"
        :sewing="isCounting && !time.isBreakTime"
      />

      <div class="side">
        <!-- 只是顯示目前在哪個階段，不是按鈕 -->
        <ol class="stages">
          <li :aria-current="time.isBreakTime ? null : 'step'">專注 25 分</li>
          <li :aria-current="time.isBreakTime ? 'step' : null">休息 {{ breakMinutes }} 分</li>
        </ol>

        <stitched-time :pattern="embroidery.currentPattern" :text="timeLeftText" />

        <!-- 沒有代辦事項時，直接在這裡輸入 -->
        <form v-if="needItem" @submit.prevent="addItem">
          <input
            v-model="newItem"
            aria-label="這一輪要做什麼"
            autocomplete="off"
            placeholder="這一輪要做什麼？可以不填"
          />

          <button v-if="newItem.trim()" type="submit">加入</button>
        </form>

        <h1 v-else>{{ title }}</h1>

        <p class="hint" role="status">{{ hint }}</p>

        <div :aria-label="`這一組完成 ${embroidery.rounds} 輪`" class="marks" role="img">
          <!-- 完成的輪數顯示番茄，還沒完成的顯示空的圓圈 -->
          <span v-for="n in ROUNDS" :key="n" :class="{ empty: n > embroidery.rounds }">
            <transition name="mark">
              <img v-if="n <= embroidery.rounds" alt="" src="@/assets/tomato.webp" />
            </transition>
          </span>
        </div>
      </div>
    </section>

    <section class="panel">
      <stitch-progress
        class="inner"
        :pattern="embroidery.currentPattern"
        :progress="hoopProgress"
      />

      <div class="keys inner">
        <div class="actions">
          <!-- 主按鈕：文字會跟著狀態改變，任何時候都可以按 -->
          <v-btn class="main" :text="mainText" variant="flat" @click="onMainClick"></v-btn>

          <!-- 用得到的時候才出現 -->
          <template v-if="time.isBreakTime">
            <v-btn text="跳過休息" @click="finish"></v-btn>

            <v-btn
              v-if="time.mode === MODE.SHORT_BREAK"
              text="改休 15 分"
              @click="startLongBreak"
            ></v-btn>
          </template>

          <template v-else-if="list.currentItem">
            <v-btn text="跳過這一輪" @click="finish"></v-btn>

            <v-btn v-if="isStarted" text="重新計時" @click="reset"></v-btn>
          </template>
        </div>

        <div class="links">
          <v-btn
            v-for="panel in PANELS"
            :key="panel.id"
            :text="panel.text"
            @click="openPanel = panel.id"
          ></v-btn>
        </div>
      </div>
    </section>

    <!-- openPanel 是目前打開的視窗，一次只會開一個 -->
    <component
      :is="panel.component"
      v-for="panel in PANELS"
      :key="panel.id"
      :model-value="openPanel === panel.id"
      @update:model-value="openPanel = ''"
    />
  </div>
</template>

<script setup>
import { useWebNotification } from '@vueuse/core'
import { computed, onUnmounted, ref } from 'vue'
import EmbroideryHoop from '@/components/EmbroideryHoop.vue'
import PatternDialog from '@/components/PatternDialog.vue'
import SoundDialog from '@/components/SoundDialog.vue'
import StitchedTime from '@/components/StitchedTime.vue'
import StitchProgress from '@/components/StitchProgress.vue'
import TaskDialog from '@/components/TaskDialog.vue'
import WallDialog from '@/components/WallDialog.vue'
import { ROUNDS, useEmbroideryStore } from '@/stores/embroidery'
import { useListStore } from '@/stores/list'
import { useSettingsStore } from '@/stores/settings'
import { MODE, useTimeStore } from '@/stores/time'

const embroidery = useEmbroideryStore()
const list = useListStore()
const settings = useSettingsStore()
const time = useTimeStore()

const PANELS = [
  { id: 'task', text: '代辦事項', component: TaskDialog },
  { id: 'pattern', text: '換圖案', component: PatternDialog },
  { id: 'wall', text: '我的繡布牆', component: WallDialog },
  { id: 'sound', text: '聲音', component: SoundDialog },
]
const openPanel = ref('')

// 是不是正在倒數
const isCounting = ref(false)
// 計時器
let timer

// 這一輪開始了沒，包含暫停
const isStarted = computed(() => isCounting.value || time.timeLeft < time.totalTime)

// 倒數時間文字
const timeLeftText = computed(() => {
  const m = Math.floor(time.timeLeft / 60)
    .toString()
    .padStart(2, '0')
  const s = (time.timeLeft % 60).toString().padStart(2, '0')
  return m + ':' + s
})

const breakMinutes = computed(() => (time.mode === MODE.LONG_BREAK ? 15 : 5))

// 下一個代辦事項的文字，沒有就是 undefined
const nextItem = computed(() => list.items[0]?.text)

// 準備開始專注，但是沒有代辦事項，就顯示輸入框
const needItem = computed(() => !time.isBreakTime && !list.hasWork)

const title = computed(() => {
  if (time.isBreakTime) return '休息一下，起來走走'
  return list.currentItem || `下一個：${nextItem.value}`
})

// 告訴使用者接下來會發生什麼事
const hint = computed(() => {
  if (time.isBreakTime) {
    if (!isCounting.value) return '休息暫停中'
    return nextItem.value ? `休息完會自動開始「${nextItem.value}」` : '休息完就可以開始下一輪'
  }
  if (isCounting.value) return '時間到會響鈴，然後自動休息 5 分鐘'
  if (isStarted.value) return '暫停中，針停在布上'
  return '按下開始，25 分鐘剛好繡完一幅'
})

// 主按鈕的文字
const mainText = computed(() => {
  if (isCounting.value) return '暫停'
  // 休息是自動開始的，所以停下來一定是暫停
  if (time.isBreakTime) return '繼續休息'
  return isStarted.value ? '繼續專注' : '開始專注'
})

// 繡框上的進度，完成的作品會留在繡框上，直到下一輪專注開始
const hoopProgress = computed(() => embroidery.finishedProgress ?? time.focusProgress)

const { show } = useWebNotification({
  title: '時間到',
  icon: new URL('@/assets/icon.png', import.meta.url).href,
})

const newItem = ref('')

function addItem() {
  const text = newItem.value.trim()
  if (text) list.addItem(text)
  newItem.value = ''
}

// 主按鈕：倒數中就暫停，其他時候就開始或繼續
function onMainClick() {
  if (isCounting.value) {
    pauseTimer()
    return
  }
  // 輸入框有字但還沒按加入，也一起加進去
  addItem()
  startTimer()
}

// 開始倒數
function startTimer() {
  // 有兩種狀況
  // 1. 停止開始
  // 2. 暫停繼續
  // 停止開始的時候，要把未完成的第一項變成目前代辦事項，並換上新的布
  if (!time.isBreakTime && !list.currentItem) {
    list.startNextItem()
    embroidery.startNew()
  }

  isCounting.value = true

  // 計算結束時間
  // Date.now() 取得 1970/1/1 00:00 到目前的毫秒數
  // 結束時間 = 目前毫秒數 + 倒數剩餘毫秒數 = 目前毫秒數 + 剩餘秒數 * 1000
  const endTime = Date.now() + time.timeLeft * 1000

  clearInterval(timer)
  timer = setInterval(() => {
    time.updateTimeLeft(endTime)
    if (time.timeLeft <= 0) {
      finish()
    }
  }, 250)
}

function pauseTimer() {
  clearInterval(timer)
  isCounting.value = false
}

function reset() {
  pauseTimer()
  time.resetTimeLeft()
}

async function ring() {
  try {
    await new Audio(settings.selectedAlarm.file).play()
  } catch {
    // 瀏覽器不允許播放聲音時，還有通知可以看
  }
}

// 時間到或跳過
function finish() {
  pauseTimer()
  ring()
  show({ body: time.isBreakTime ? '休息結束，回來專注' : `「${list.currentItem}」完成，休息一下` })

  if (time.isBreakTime) {
    // 休息完，回到專注
    time.changeMode(MODE.FOCUS)
  } else {
    // 專注完，把代辦事項和作品一起存到已完成
    const progress = time.focusProgress
    embroidery.finish(progress)
    list.finishCurrentItem({ patternId: embroidery.currentId, progress })
    time.resetTimeLeft()
    // 每次專注完都要休息
    time.changeMode(MODE.SHORT_BREAK)
  }

  // 自動開始休息，休息完如果還有代辦事項，就自動開始下一個
  if (time.isBreakTime || list.hasWork) startTimer()
}

// 把這次休息改成 15 分鐘
function startLongBreak() {
  pauseTimer()
  time.changeMode(MODE.LONG_BREAK)
  startTimer()
}

onUnmounted(pauseTimer)
</script>

<style scoped>
.page {
  display: grid;
  grid-template-rows: 1fr auto;
  min-height: 100vh;
  min-height: 100svh;
}

.table {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 5vw, 80px);
  width: 100%;
  max-width: 1180px;
  margin: auto;
  padding: 14px 32px;
}

/* 目前的階段用縫線標示 */
.stages {
  display: flex;
  gap: 24px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 20px;
}

.stages li {
  border-bottom: 3px dashed transparent;
  opacity: 0.6;
  transition:
    opacity 0.4s ease,
    border-color 0.4s ease;
}

.stages [aria-current] {
  border-color: currentColor;
  opacity: 1;
}

.side canvas {
  margin: 6px 0 4px -6px;
}

h1,
form {
  min-height: 46px;
  font-size: 24px;
  line-height: 46px;
  overflow-wrap: anywhere;
}

form {
  display: flex;
  gap: 12px;
  max-width: 420px;
}

form input {
  flex: 1;
  min-width: 0;
  border: 0;
  border-bottom: 2px dashed currentColor;
  outline: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 20px;
}

form input:focus {
  border-bottom-style: solid;
}

form input::placeholder {
  color: inherit;
  opacity: 0.8;
}

form button {
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 18px;
  cursor: pointer;
}

.hint {
  margin: 4px 0 14px;
  font-size: 16px;
}

.marks {
  display: flex;
  gap: 8px;
}

.marks span {
  width: 44px;
  height: 44px;
  border: 2px dashed transparent;
  border-radius: 50%;
}

.marks .empty {
  border-color: currentColor;
  opacity: 0.5;
}

.marks img {
  display: block;
  width: 100%;
}

/* 新的番茄出現時彈一下 */
.mark-enter-active {
  transition: transform 0.6s cubic-bezier(0.3, 1.8, 0.5, 1);
}

.mark-enter-from {
  transform: scale(0);
}

/* 下方的米白色布片 */
.panel {
  position: relative;
  padding: 18px 32px 16px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: 0 -4px 14px rgb(8 14 32 / 0.28);
}

.panel::before {
  content: '';
  position: absolute;
  inset: 7px 0 auto;
  border-top: 2px dashed #c3a26b;
}

.inner {
  max-width: 1240px;
  margin: auto;
}

.keys {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 24px;
  padding-top: 10px;
}

.actions,
.links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.actions .v-btn,
.links .v-btn {
  min-width: 0;
  height: 44px;
  padding: 0 12px;
  color: inherit;
  font-size: 16px;
}

/* 主按鈕像一塊布標，外框是縫線 */
.actions .main {
  min-width: 168px;
  height: 56px;
  margin-right: 8px;
  outline: 2px dashed rgb(255 255 255 / 0.65);
  outline-offset: -6px;
  background: rgb(var(--v-theme-primary));
  color: #fff;
  box-shadow: 0 3px 8px rgb(60 45 20 / 0.32);
  font-size: 20px;
  transition:
    transform 0.2s ease,
    background-color 0.6s ease;
}

.actions .main:hover {
  transform: translateY(-2px);
}

.actions .main:active {
  transform: translateY(1px);
}

.actions .main:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 3px;
}

@media (max-width: 700px) {
  .table {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: 0;
    padding: 8px 16px 12px;
  }

  .side {
    display: grid;
    justify-items: center;
    text-align: center;
  }

  .side canvas {
    width: 250px;
  }

  .stages {
    font-size: 17px;
  }

  h1,
  form {
    min-height: 38px;
    font-size: 20px;
    line-height: 38px;
  }

  form input {
    font-size: 17px;
    text-align: center;
  }

  .hint {
    margin: 0 0 8px;
  }

  .marks span {
    width: 34px;
    height: 34px;
  }

  .panel {
    padding: 16px 12px 10px;
  }

  .keys,
  .actions {
    justify-content: center;
  }

  .actions .main {
    width: 100%;
    margin: 0;
  }

  .links .v-btn {
    padding: 0 9px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .actions .main,
  .mark-enter-active {
    transition: none;
  }
}
</style>

<route lang="yaml">
meta:
  title: 首頁
</route>
