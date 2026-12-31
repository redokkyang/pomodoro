<template>
  <v-app :style="{ '--weave': weave }">
    <v-main>
      <router-view />
    </v-main>

    <v-footer class="credit justify-center" color="background">
      <a
        href="https://www.flaticon.com/free-icons/pomodoro-technique"
        title="pomodoro technique icons"
      >
        Pomodoro technique icons created by Magnific - Flaticon
      </a>
    </v-footer>
  </v-app>
</template>

<script setup>
import { watch } from 'vue'
import { useTheme } from 'vuetify'
import { createWeave } from '@/embroidery/draw'
import { useEmbroideryStore } from '@/stores/embroidery'

const embroidery = useEmbroideryStore()
const theme = useTheme()

// 背景的布紋是用程式畫的，放進 CSS 變數讓下面的 style 使用
const weave = `url(${createWeave()})`

// 網頁的配色跟著繡框上的圖樣，immediate 代表一開始就先執行一次
watch(
  () => embroidery.currentPattern.id,
  (id) => theme.change(id),
  { immediate: true },
)
</script>

<!-- 這裡沒有 scoped，因為是整個網站共用的樣式 -->
<style>
:root {
  --v-font-body: 'Huninn', 'Microsoft JhengHei', 'PingFang TC', sans-serif;
}

/* 彈出的視窗不在 .v-application 裡面，所以要一起設定 */
.v-application,
.v-overlay-container {
  font-family: var(--v-font-body);
  letter-spacing: 0.03em;
}

/* 亞麻布的背景，換圖樣時顏色慢慢過渡 */
.v-application {
  background-image:
    radial-gradient(
      circle at 42% 30%,
      rgb(255 255 255 / 0.07),
      transparent 45%,
      rgb(6 12 28 / 0.2)
    ),
    var(--weave);
  transition: background-color 1.2s ease;
}

/* 粉圓體只有一種粗細，用大小區分層次，不用粗體 */
h1,
h2 {
  margin: 0;
  font-weight: 400;
}

.v-btn {
  letter-spacing: 0.03em;
}

.credit {
  flex: none;
  padding-block: 14px;
  font-size: 13px;
  transition: background-color 1.2s ease;
}

.credit a {
  color: inherit;
}
</style>
