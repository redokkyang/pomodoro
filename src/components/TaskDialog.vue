<template>
  <base-dialog v-model="open" title="代辦事項">
    <v-text-field
      ref="newItemTextField"
      v-model="newItem"
      append-inner-icon="mdi-plus"
      label="新增代辦事項"
      :rules="itemRules"
      variant="outlined"
      @click:append-inner="addItem"
      @keydown.enter="onEnter"
      @update:focused="onNewItemFocusUpdate"
    />

    <h3>未完成</h3>

    <ul>
      <li v-if="list.currentItem" class="current">{{ list.currentItem }}（這一輪）</li>

      <list-item
        v-for="item in list.items"
        :key="item.id"
        :item="item"
        @delete="list.delItem(item.id)"
        @update="(text) => list.editItem(item.id, text)"
      />

      <li v-if="!list.hasWork">還沒有代辦事項，在上面新增第一個。</li>
    </ul>

    <h3>已完成</h3>

    <ul>
      <li v-for="item in list.finishedItems" :key="item.id">
        <span>{{ item.text }}</span>

        <v-btn
          :aria-label="`刪除 ${item.text}`"
          icon="mdi-delete-outline"
          @click="list.delFinishedItem(item.id)"
        ></v-btn>
      </li>

      <li v-if="list.finishedItems.length === 0">完成的代辦事項會放在這裡。</li>
    </ul>
  </base-dialog>
</template>

<script setup>
import { nextTick, ref, useTemplateRef } from 'vue'
import BaseDialog from '@/components/BaseDialog.vue'
import ListItem from '@/components/ListItem.vue'
import { useListStore } from '@/stores/list'

const list = useListStore()

// 視窗有沒有打開，在外面用 v-model 綁定
const open = defineModel({ type: Boolean })

// 不能空白，也不能只有空格
const itemRules = [(value) => Boolean(value?.trim()) || '請輸入代辦事項']

const newItem = ref('')
const newItemTextField = useTemplateRef('newItemTextField')

function addItem() {
  if (!newItemTextField.value.isValid) return

  list.addItem(newItem.value.trim())

  newItemTextField.value.reset()
}

function onEnter(event) {
  // 用注音選字時也會按 Enter，這時候還不能新增
  if (event.isComposing) return
  addItem()
}

async function onNewItemFocusUpdate(focus) {
  if (!focus && !newItem.value) {
    await nextTick()
    // 關閉視窗時輸入框也會失去焦點，這時候已經不存在了
    newItemTextField.value?.resetValidation()
  }
}
</script>

<style scoped>
h3 {
  margin: 12px 0 0;
  font-size: 18px;
  font-weight: 400;
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

/* ListItem 的最外層也是 li，所以也會套用到 */
li {
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 52px;
  border-bottom: 2px dashed #ddceae;
}

li:last-child {
  border-bottom: 0;
}

li span {
  flex: 1;
  overflow-wrap: anywhere;
}

.current {
  color: rgb(var(--v-theme-primary));
}
</style>
