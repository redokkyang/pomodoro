<template>
  <base-dialog v-model="open" title="聲音">
    <v-radio-group v-model="settings.selectedAlarmId" hide-details label="時間到的鈴聲">
      <div v-for="alarm in ALARMS" :key="alarm.id" class="alarm">
        <v-radio :label="alarm.name" :value="alarm.id"></v-radio>
        <audio :aria-label="`試聽 ${alarm.name}`" controls :src="alarm.file"></audio>
      </div>
    </v-radio-group>

    <v-switch
      color="primary"
      hide-details
      inset
      label="雨聲"
      :model-value="isRaining"
      @update:model-value="toggleRain"
    ></v-switch>
  </base-dialog>
</template>

<script setup>
import BaseDialog from '@/components/BaseDialog.vue'
import { useRain } from '@/composables/useRain'
import { ALARMS } from '@/constants/alarms'
import { useSettingsStore } from '@/stores/settings'

const settings = useSettingsStore()
const { isRaining, toggleRain } = useRain()

const open = defineModel({ type: Boolean })
</script>

<style scoped>
.alarm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 16px;
  padding: 6px 0;
}

.alarm .v-radio {
  flex: 1 0 100px;
}

audio {
  flex: 1 1 220px;
  max-width: 320px;
  height: 40px;
}
</style>
