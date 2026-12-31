import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DEFAULT_PATTERN_ID, getPattern } from '@/embroidery/patterns'

// 幾輪算一組，完成一輪就多一顆番茄
export const ROUNDS = 4

export const useEmbroideryStore = defineStore(
  'embroidery',
  () => {
    // 繡框上的圖樣，一次只繡一張
    const currentId = ref(DEFAULT_PATTERN_ID)
    // 剛完成的作品繡到哪裡，0 ~ 1，null 代表還沒完成
    // 休息時專注的時間已經重設，要靠這個值讓作品停在完成的樣子
    const finishedProgress = ref(null)
    // 這一組已經完成幾輪
    const rounds = ref(0)

    const currentPattern = computed(() => getPattern(currentId.value))

    // 換一塊新的布
    const startNew = () => {
      finishedProgress.value = null
      // 四顆番茄都有了，重新開始算
      if (rounds.value >= ROUNDS) rounds.value = 0
    }

    const finish = (progress) => {
      finishedProgress.value = progress
      // 只有完整繡完才算一輪，跳過的不算
      if (progress >= 1) rounds.value++
    }

    return {
      currentId,
      finishedProgress,
      rounds,
      currentPattern,
      startNew,
      finish,
    }
  },
  {
    persist: {
      key: 'pomodoro-embroidery',
    },
  },
)
