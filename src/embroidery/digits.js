/**
 * 繡出來的時間數字
 *
 * 把字畫到看不見的 canvas，再找出字的範圍，用一排斜線填滿，最後用線收邊。
 */
import { hexToRgb, mix, rgba } from './color'
import { createCanvas } from './draw'

const WIDTH = 130
const HEIGHT = 190
const BASELINE = 150
const FONT = '700 158px "Libre Caslon Text", Georgia, serif'
const BLACK = [0, 0, 0]
const WHITE = [255, 255, 255]

// 每個字的寬度，冒號比較窄
const getStep = (char) => (char === ':' ? 46 : 94)

// 找出字的範圍，回傳一排一排的針
function sewGlyph(char, fill) {
  const canvas = createCanvas(HEIGHT)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.font = FONT
  ctx.textAlign = 'center'
  ctx.fillText(char, WIDTH / 2, BASELINE)
  const { data } = ctx.getImageData(0, 0, HEIGHT, HEIGHT)
  // 第 4 個數字是透明度，大於 120 就是在字裡面
  const isInside = (x, y) => {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return false
    return data[(Math.floor(y) * HEIGHT + Math.floor(x)) * 4 + 3] > 120
  }

  const stitches = []
  const slope = -0.32
  for (let row = -60; row < HEIGHT + 60; row += 4.1) {
    let from = null
    for (let x = 0; x <= WIDTH; x++) {
      const inside = isInside(x, row + x * slope)
      if (inside && from === null) from = x
      if (!inside && from !== null) {
        const color = mix(fill[0], fill[1], 0.1 + Math.random() * 0.5)
        if (x - from > 2) {
          stitches.push({ a: [from, row + from * slope], b: [x, row + x * slope], color })
        }
        from = null
      }
    }
  }
  return stitches
}

function createGlyph(char, { digits }) {
  const edge = hexToRgb(digits.edge)
  const fill = digits.fill.map((hex) => hexToRgb(hex))
  const canvas = createCanvas(HEIGHT * 2)
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  ctx.font = FONT
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'

  const strokeText = (width, style, x = 0, y = 0) => {
    ctx.lineWidth = width
    ctx.strokeStyle = style
    ctx.strokeText(char, WIDTH / 2 + x, BASELINE + y)
  }
  strokeText(8, 'rgba(5, 10, 25, 0.4)', 2.5, 4)
  strokeText(8, rgba(mix(edge, [30, 15, 10], 0.45)))

  // 填滿，每一針先畫深色再畫亮色，中間比較亮
  for (const { a, b, color } of sewGlyph(char, fill)) {
    const shine = ctx.createLinearGradient(...a, ...b)
    shine.addColorStop(0, rgba(mix(color, edge, 0.45)))
    shine.addColorStop(0.3, rgba(color))
    shine.addColorStop(0.6, rgba(mix(color, WHITE, 0.35)))
    shine.addColorStop(1, rgba(mix(color, edge, 0.45)))
    const dark = rgba(mix(color, mix(edge, BLACK, 0.4), 0.45))
    for (const [width, style] of [
      [4.6, dark],
      [3.3, shine],
    ]) {
      ctx.lineWidth = width
      ctx.strokeStyle = style
      ctx.beginPath()
      ctx.moveTo(...a)
      ctx.lineTo(...b)
      ctx.stroke()
    }
  }

  // 收邊
  strokeText(5, rgba(mix(edge, BLACK, 0.28)))
  ctx.setLineDash([7, 1.8])
  strokeText(3.6, digits.edge)
  return canvas
}

// 畫過的字會記起來，倒數時就不用每秒重畫
const glyphs = new Map()

function getGlyph(char, pattern) {
  const key = pattern.id + char
  if (!glyphs.has(key)) glyphs.set(key, createGlyph(char, pattern))
  return glyphs.get(key)
}

// 字型下載好以後要重新產生，不然會一直用替代的字型
export async function loadDigitFont() {
  await document.fonts.load(FONT, '0123456789:')
  glyphs.clear()
}

// 把 25:00 畫到 430 x 150 的範圍
export function drawTime(ctx, text, pattern) {
  const scale = 0.86
  ctx.clearRect(0, 0, 430, 150)
  let left = 4
  for (const char of text) {
    const step = getStep(char)
    const size = HEIGHT * scale
    const x = left + step / 2 - (WIDTH / 2) * scale
    ctx.drawImage(getGlyph(char, pattern), x, 75 - 97 * scale, size, size)
    left += step
  }
}
