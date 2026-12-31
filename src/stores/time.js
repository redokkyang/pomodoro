import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

// 三種模式
export const MODE = {
  FOCUS: 'focus',
  SHORT_BREAK: 'short',
  LONG_BREAK: 'long',
}

// 每種模式的總秒數，開發時的時間比較短，設定在 .env.development
const TIMES = {
  [MODE.FOCUS]: Number(import.meta.env.VITE_TIME),
  [MODE.SHORT_BREAK]: Number(import.meta.env.VITE_TIME_BREAK),
  // 長休是短休的 3 倍，也就是 15 分鐘
  [MODE.LONG_BREAK]: Number(import.meta.env.VITE_TIME_BREAK) * 3,
}

export const useTimeStore = defineStore(
  'time',
  () => {
    const mode = ref(MODE.FOCUS)
    // 專注和休息的剩餘秒數分開記，專注到一半去休息，回來才能接著繡
    const focusLeft = ref(TIMES[MODE.FOCUS])
    const breakLeft = ref(TIMES[MODE.SHORT_BREAK])

    const isBreakTime = computed(() => mode.value !== MODE.FOCUS)

    // 目前模式的總秒數
    const totalTime = computed(() => TIMES[mode.value])

    // 目前模式的剩餘秒數
    const timeLeft = computed({
      get() {
        return isBreakTime.value ? breakLeft.value : focusLeft.value
      },
      set(seconds) {
        if (isBreakTime.value) breakLeft.value = seconds
        else focusLeft.value = seconds
      },
    })

    // 專注的進度，0 ~ 1，決定要繡到第幾針
    const focusProgress = computed(() => Math.max(0, 1 - focusLeft.value / TIMES[MODE.FOCUS]))

    // 用傳入的結束時間重新計算剩餘秒數
    const updateTimeLeft = (endTime) => {
      // 結束時間毫秒 - 目前毫秒 = 剩餘毫秒數
      // 剩餘毫秒數 / 1000 = 剩餘秒數 (有小數點)
      // 剩餘秒數 (有小數點) --> 無條件進位 (無小數點) --> 跟 0 比，取大的，避免變成負數
      timeLeft.value = Math.max(0, Math.ceil((endTime - Date.now()) / 1000))
    }

    const resetTimeLeft = () => {
      timeLeft.value = totalTime.value
    }

    const changeMode = (newMode) => {
      mode.value = newMode
      // 每次休息都從頭開始算
      if (isBreakTime.value) resetTimeLeft()
    }

    return {
      mode,
      focusLeft,
      breakLeft,
      isBreakTime,
      totalTime,
      timeLeft,
      focusProgress,
      updateTimeLeft,
      resetTimeLeft,
      changeMode,
    }
  },
  {
    persist: {
      key: 'pomodoro-time',
      // timeLeft 是算出來的，只需要保存這三個
      pick: ['mode', 'focusLeft', 'breakLeft'],
    },
  },
)
