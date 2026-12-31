/**
 * 五個主題的設定
 *
 * photo：繡好的樣子，cloth：還沒繡的布，hoop：繡框，都是圖片
 * digits：時間數字的顏色
 * theme：網頁的配色，會在 plugins/vuetify.js 變成 Vuetify 主題
 * data：每一針的位置和段落，從圖片分析出來的
 */
import archCloth from '@/assets/patterns/arch-cloth.webp'
import archData from '@/assets/patterns/arch.json'
import archPhoto from '@/assets/patterns/arch.webp'
import campCloth from '@/assets/patterns/camp-cloth.webp'
import campData from '@/assets/patterns/camp.json'
import campPhoto from '@/assets/patterns/camp.webp'
import deskCloth from '@/assets/patterns/desk-cloth.webp'
import deskData from '@/assets/patterns/desk.json'
import deskPhoto from '@/assets/patterns/desk.webp'
import darkHoop from '@/assets/patterns/hoop-dark.webp'
import lightHoop from '@/assets/patterns/hoop-light.webp'
import seaCloth from '@/assets/patterns/sea-cloth.webp'
import seaData from '@/assets/patterns/sea.json'
import seaPhoto from '@/assets/patterns/sea.webp'
import solarCloth from '@/assets/patterns/solar-cloth.webp'
import solarData from '@/assets/patterns/solar.json'
import solarPhoto from '@/assets/patterns/solar.webp'

// data.stitches 是一長串數字，每 5 個是一針：起點 x、y，終點 x、y，線的顏色
function readStitches(numbers) {
  const stitches = []
  for (let i = 0; i < numbers.length; i += 5) {
    const [ax, ay, bx, by, color] = numbers.slice(i, i + 5)
    stitches.push({
      a: [ax, ay],
      b: [bx, by],
      // 0xff0000 -> [255, 0, 0]
      color: [color >> 16, (color >> 8) & 255, color & 255],
    })
  }
  return stitches
}

export const PATTERNS = [
  {
    id: 'camp',
    name: '山林露營',
    photo: campPhoto,
    cloth: campCloth,
    hoop: lightHoop,
    digits: { fill: ['#e7dcc2', '#fffaf0'], edge: '#e39a4a' },
    theme: { background: '#2f4a44', text: '#f5eedf', primary: '#3b6552' },
    data: campData,
  },
  {
    id: 'sea',
    name: '燈塔海景',
    photo: seaPhoto,
    cloth: seaCloth,
    hoop: lightHoop,
    digits: { fill: ['#ece2cd', '#fffaf0'], edge: '#cf6248' },
    theme: { background: '#2c5468', text: '#f5eedf', primary: '#2b6079' },
    data: seaData,
  },
  {
    id: 'solar',
    name: '太陽星圖',
    photo: solarPhoto,
    cloth: solarCloth,
    hoop: darkHoop,
    digits: { fill: ['#e2b75c', '#f8e3a6'], edge: '#b98a38' },
    theme: { background: '#262f50', text: '#f5eedf', primary: '#3f4d86' },
    data: solarData,
  },
  {
    id: 'arch',
    name: '拱門階梯',
    photo: archPhoto,
    cloth: archCloth,
    hoop: lightHoop,
    digits: { fill: ['#f0e2cb', '#fffaf0'], edge: '#dba53f' },
    theme: { background: '#9c5542', text: '#fff5e8', primary: '#9c4a35' },
    data: archData,
  },
  {
    id: 'desk',
    name: '雨天書桌',
    photo: deskPhoto,
    cloth: deskCloth,
    hoop: lightHoop,
    digits: { fill: ['#8a5636', '#b07a50'], edge: '#4a2c1a' },
    theme: { background: '#b9c6c8', text: '#33302b', primary: '#7a4a2c' },
    data: deskData,
  },
].map(({ data, ...pattern }) => ({
  ...pattern,
  parts: data.parts,
  stitches: readStitches(data.stitches),
}))

export const DEFAULT_PATTERN_ID = 'camp'

export function getPattern(id) {
  return PATTERNS.find((pattern) => pattern.id === id) || getPattern(DEFAULT_PATTERN_ID)
}
