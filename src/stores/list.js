import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useListStore = defineStore(
  'list',
  () => {
    // 未完成代辦事項
    const items = ref([])
    // 累加用的 id
    const id = ref(1)
    // 目前代辦事項
    const currentItem = ref('')
    // 已完成代辦事項
    const finishedItems = ref([])

    // 有目前代辦事項或未完成代辦事項，休息完才會自動接著開始
    const hasWork = computed(() => currentItem.value !== '' || items.value.length > 0)

    // 繡布牆的作品就是已完成的代辦事項，新的在前面
    // 沒有作品、或一針都沒繡就跳過的，不用掛上去
    const works = computed(() =>
      finishedItems.value.filter((item) => item.embroidery?.progress > 0).toReversed(),
    )

    const addItem = (text) => {
      items.value.push({
        id: id.value++,
        text,
      })
    }

    const editItem = (itemId, text) => {
      const idx = items.value.findIndex((item) => item.id === itemId)
      items.value[idx].text = text
    }

    const delItem = (itemId) => {
      const idx = items.value.findIndex((item) => item.id === itemId)
      items.value.splice(idx, 1)
    }

    const delFinishedItem = (itemId) => {
      const idx = finishedItems.value.findIndex((item) => item.id === itemId)
      finishedItems.value.splice(idx, 1)
    }

    // 取出第一個未完成，放入目前代辦事項
    // 沒有代辦事項也可以開始，這時候就叫做自由專注
    const startNextItem = () => {
      currentItem.value = items.value.shift()?.text ?? '自由專注'
    }

    // embroidery 是這個代辦事項的刺繡作品 { patternId, progress }
    const finishCurrentItem = (embroidery) => {
      finishedItems.value.push({
        id: id.value++,
        text: currentItem.value,
        embroidery,
        finishedAt: Date.now(),
      })
      currentItem.value = ''
    }

    return {
      items,
      id,
      currentItem,
      finishedItems,
      hasWork,
      works,
      addItem,
      editItem,
      delItem,
      delFinishedItem,
      startNextItem,
      finishCurrentItem,
    }
  },
  {
    persist: {
      key: 'pomodoro-list',
    },
  },
)
