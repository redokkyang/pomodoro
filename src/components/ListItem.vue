<template>
  <li>
    <template v-if="edit">
      <v-text-field
        ref="textField"
        v-model="model"
        autofocus
        class="py-2"
        density="comfortable"
        hide-details="auto"
        label="編輯代辦事項"
        :rules="itemRules"
        variant="outlined"
        @keydown.enter="onEnter"
      />

      <v-btn aria-label="取消" icon="mdi-undo" @click="cancelEdit"></v-btn>
      <v-btn aria-label="儲存" icon="mdi-check" @click="submitEdit"></v-btn>
    </template>

    <template v-else>
      <span>{{ item.text }}</span>
      <v-btn :aria-label="`編輯 ${item.text}`" icon="mdi-pencil-outline" @click="startEdit"></v-btn>

      <v-btn
        :aria-label="`刪除 ${item.text}`"
        icon="mdi-delete-outline"
        @click="emit('delete')"
      ></v-btn>
    </template>
  </li>
</template>

<script setup>
import { ref, useTemplateRef } from 'vue'

// 不能空白，也不能只有空格
const itemRules = [(value) => Boolean(value?.trim()) || '請輸入代辦事項']

const props = defineProps({
  item: { type: Object, required: true },
})

const emit = defineEmits(['update', 'delete'])

const textField = useTemplateRef('textField')

const edit = ref(false)
const model = ref('')

function startEdit() {
  model.value = props.item.text
  edit.value = true
}

function cancelEdit() {
  edit.value = false
}

function submitEdit() {
  if (!textField.value.isValid) return
  emit('update', model.value.trim())
  edit.value = false
}

function onEnter(event) {
  // 用注音選字時也會按 Enter，這時候還不能儲存
  if (event.isComposing) return
  submitEdit()
}
</script>

<style scoped>
span {
  flex: 1;
  overflow-wrap: anywhere;
}
</style>
