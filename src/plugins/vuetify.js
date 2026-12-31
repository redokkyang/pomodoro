/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
import { zhHant } from 'vuetify/locale'
import { DEFAULT_PATTERN_ID, PATTERNS } from '@/embroidery/patterns'
// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// 每個刺繡圖樣都有自己的主題，主題名稱就是圖樣的 id
// 結果會像這樣：{ camp: { ... }, sea: { ... }, solar: { ... } }
const themes = Object.fromEntries(
  PATTERNS.map(({ id, theme }) => [
    id,
    {
      dark: false,
      colors: {
        background: theme.background,
        // 下方的操作區和彈出的視窗是米白色的布，每個主題都一樣
        surface: '#f6f0e1',
        primary: theme.primary,
        'on-background': theme.text,
        'on-surface': '#2b3247',
      },
    },
  ]),
)

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: DEFAULT_PATTERN_ID,
    themes,
  },
  // 元件的預設外觀，寫在這裡就不用每個按鈕都設定一次
  defaults: {
    VBtn: { color: 'primary', rounded: 'lg', variant: 'text' },
    VTextField: { color: 'primary', rounded: 'lg' },
    VRadio: { color: 'primary' },
  },
  locale: {
    locale: 'zhHant',
    messages: { zhHant },
  },
})
