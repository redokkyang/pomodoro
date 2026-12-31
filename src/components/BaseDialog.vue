<template>
  <v-dialog v-model="open" max-width="640" scrollable>
    <v-card class="box" rounded="xl">
      <header>
        <h2>{{ title }}</h2>
        <v-btn color="on-surface" text="關閉" @click="open = false"></v-btn>
      </header>

      <v-card-text>
        <slot></slot>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
})

const open = defineModel({ type: Boolean })
</script>

<style scoped>
/* 布片邊緣的縫線 */
.box {
  outline: 2px dashed #c3a26b;
  outline-offset: -10px;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 20px 0 28px;
}

h2 {
  font-size: 22px;
}

.box :deep(.v-card-text) {
  margin-bottom: 14px;
  padding: 12px 28px 16px;
  font-size: 16px;
}
</style>
