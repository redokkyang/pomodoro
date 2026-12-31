/**
 * 把刺繡畫到 canvas 上
 *
 * 每個圖案有兩張圖：還沒繡的布（cloth）和繡好的樣子（photo）。
 * 每繡一針，就用 photo 當成「線」畫一小段，所以全部繡完就會是完整的圖片。
 *
 * 這裡的函式都使用 1000 x 1000 的座標，
 * 呼叫前要先用 ctx.setTransform() 縮放成 canvas 實際的大小。
 */
import { createRandom, mix, rgba } from './color'

const FULL_CIRCLE = Math.PI * 2
const BLACK = [0, 0, 0]
const WHITE = [255, 255, 255]

export function createCanvas(size) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas
}

// ---------- 圖片 ----------

const images = new Map()

function loadImage(src) {
  // 下載過的會記起來，不用重新下載
  if (!images.has(src)) {
    const image = new Image()
    image.src = src
    images.set(
      src,
      image.decode().then(() => image),
    )
  }
  return images.get(src)
}

// 下載一個圖案需要的三張圖：布、繡好的樣子、繡框
export async function loadPattern(pattern) {
  const [cloth, photo, hoop] = await Promise.all(
    [pattern.cloth, pattern.photo, pattern.hoop].map((src) => loadImage(src)),
  )
  return { cloth, photo, hoop }
}

// ---------- 背景的布紋 ----------

// 一條線的明暗，每條線粗細不同，沿著線的方向也會慢慢變化
const POINTS = 16

function createThreads(count, random) {
  return Array.from({ length: count }, () => {
    // 少數幾條線比較粗，亞麻布才有的「竹節」
    const base = (random() - 0.5) * (random() < 0.08 ? 2.2 : 1)
    return Array.from({ length: POINTS }, () => base + (random() - 0.5) * 0.9)
  })
}

// t 是線上的位置 0 ~ 1，頭尾相接，所以可以當成重複的背景圖
function getThreadLight(thread, t) {
  const pos = t * POINTS
  const i = Math.floor(pos)
  const f = pos - i
  const smooth = f * f * (3 - 2 * f)
  return thread[i % POINTS] * (1 - smooth) + thread[(i + 1) % POINTS] * smooth
}

// 一個像素一個像素算出亞麻布的紋路，setPixel 決定每個像素的顏色
function createLinen(size, setPixel) {
  const canvas = createCanvas(size)
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(size, size)
  const random = createRandom(5)
  const count = Math.ceil(size / 2)
  const weft = createThreads(count, random)
  const warp = createThreads(count, random)

  let offset = 0
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const row = Math.floor(y / 2)
      const col = Math.floor(x / 2)
      const light =
        getThreadLight(weft[row], x / size) * 0.085 +
        getThreadLight(warp[col], y / size) * 0.075 +
        // 直線和橫線輪流在上面
        ((row + col) % 2 ? 0.05 : -0.05) +
        (random() - 0.5) * 0.07
      image.data.set(setPixel(light, x / size, y / size), offset)
      offset += 4
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

// 網頁背景的布紋，只有半透明的黑和白，所以每個主題的底色都能用同一張
export function createWeave() {
  return createLinen(512, (light) => {
    const v = light > 0 ? 255 : 0
    return [v, v, v, Math.abs(light) * (v ? 210 : 330)]
  }).toDataURL()
}

// ---------- 布和線 ----------

// 圖片在 1000 x 1000 座標裡的位置和大小
const IMAGE_START = 76
const IMAGE_SIZE = 848

// 把圖片畫在繡框裡，image 是 cloth 或 photo
export function drawFabric(ctx, image) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(500, 500, 423, 0, FULL_CIRCLE)
  ctx.clip()
  ctx.drawImage(image, IMAGE_START, IMAGE_START, IMAGE_SIZE, IMAGE_SIZE)
  ctx.restore()
}

// 把繡好的圖片變成可以拿來畫線的「顏料」
export function createThread(ctx, photo) {
  const thread = ctx.createPattern(photo, 'no-repeat')
  const scale = IMAGE_SIZE / photo.naturalWidth
  thread.setTransform(new DOMMatrix([scale, 0, 0, scale, IMAGE_START, IMAGE_START]))
  return thread
}

// 畫一針，part 是這一針完成的比例 0 ~ 1
export function drawStitch(ctx, { a, b }, thread, part = 1) {
  ctx.strokeStyle = thread
  ctx.lineWidth = 9
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.lineTo(a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part)
  ctx.stroke()
}

// ---------- 繡框 ----------

export function drawHoop(ctx, hoop) {
  // 影子的大小不會跟著 setTransform 縮放，要自己乘上比例
  const scale = ctx.getTransform().a
  ctx.save()
  // 繡框落在布上的影子
  const shade = ctx.createRadialGradient(504, 510, 385, 500, 500, 418)
  shade.addColorStop(0, 'rgba(30, 18, 8, 0)')
  shade.addColorStop(1, 'rgba(30, 18, 8, 0.32)')
  ctx.fillStyle = shade
  ctx.beginPath()
  ctx.arc(500, 500, 423, 0, FULL_CIRCLE)
  ctx.fill()

  ctx.shadowColor = 'rgba(12, 10, 14, 0.5)'
  ctx.shadowBlur = 20 * scale
  ctx.shadowOffsetX = 6 * scale
  ctx.shadowOffsetY = 12 * scale
  ctx.drawImage(hoop, 0, 0, 1000, 1000)
  ctx.restore()
}

// ---------- 針 ----------

const NEEDLE_LENGTH = 210

// from：線從布的哪裡出來，沒有就不畫線；lift：針離布的高度
function drawNeedleAndThread(ctx, { tip, angle, lift, color, from, slack }) {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const x = tip[0] + cos * lift * 0.3
  const y = tip[1] - lift
  const endX = x + cos * (NEEDLE_LENGTH - 9)
  const endY = y + sin * (NEEDLE_LENGTH - 9)

  if (from) {
    const strand = (offset, width, style) => {
      ctx.strokeStyle = style
      ctx.lineWidth = width
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(from[0] + offset, from[1] + offset)
      ctx.bezierCurveTo(
        from[0] + slack[0] + offset,
        from[1] + slack[1] + offset,
        endX + slack[2] + offset,
        endY + slack[3] + offset,
        endX + offset,
        endY + offset,
      )
      ctx.stroke()
    }
    strand(5 + lift * 0.3, 5, 'rgba(0, 0, 0, 0.2)')
    strand(0, 5, rgba(mix(color, BLACK, 0.35)))
    strand(-0.6, 2.6, rgba(mix(color, WHITE, 0.12)))
  }

  const body = (offset, style) => {
    const L = NEEDLE_LENGTH
    ctx.save()
    ctx.translate(x + offset, y + offset * 1.5)
    ctx.rotate(angle)
    ctx.fillStyle = style
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(40, -3.6, L - 14, -4.4)
    ctx.quadraticCurveTo(L + 3, -4, L + 3, 0)
    ctx.quadraticCurveTo(L + 3, 4, L - 14, 4.4)
    ctx.quadraticCurveTo(40, 3.6, 0, 0)
    ctx.fill()
    if (offset === 0) {
      // 針孔
      ctx.fillStyle = 'rgba(20, 30, 40, 0.8)'
      ctx.beginPath()
      ctx.ellipse(L - 10, 0, 8, 1.6, 0, 0, FULL_CIRCLE)
      ctx.fill()
    }
    ctx.restore()
  }
  const steel = ctx.createLinearGradient(0, -4.5, 0, 4.5)
  steel.addColorStop(0, '#8b96a0')
  steel.addColorStop(0.35, '#ffffff')
  steel.addColorStop(0.6, '#c3ccd4')
  steel.addColorStop(1, '#59636d')
  body(5 + lift * 0.45, 'rgba(0, 0, 0, 0.28)')
  body(0, steel)
}

// 正在繡第 index 針，part 是這一針完成的比例 0 ~ 1
export function drawSewingNeedle(ctx, stitches, index, part, thread) {
  const stitch = stitches[index]
  const eased = part < 0.5 ? 2 * part * part : 1 - 2 * (1 - part) * (1 - part)
  const tip = [0, 1].map((i) => stitch.a[i] + (stitch.b[i] - stitch.a[i]) * eased)
  drawStitch(ctx, stitch, thread, eased)
  drawNeedleAndThread(ctx, {
    tip,
    angle: -0.82,
    lift: Math.sin(Math.PI * part) * 14,
    color: stitch.color,
    from: tip,
    slack: [90, 90, 80, 130],
  })
}

// 停針時的金線，每一段是貝茲曲線的 6 個數字
const THREAD_IN = [688, 322, 735, 395, 850, 400, 888, 300, 915, 225, 880, 120, 851, 132]
const THREAD_OUT = [851, 132, 820, 205, 925, 215, 945, 285, 965, 345, 955, 390, 980, 432]

// 停針：把針別在右上角，金線垂到繡框外面
export function drawRestingNeedle(ctx, base) {
  const drawThread = (points, offset, width, style, dash = []) => {
    ctx.strokeStyle = style
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.setLineDash(dash)
    const moved = points.map((v, i) => v + offset * (i % 2 ? 1.3 : 1))
    ctx.beginPath()
    ctx.moveTo(moved[0], moved[1])
    for (let i = 2; i < moved.length; i += 6) ctx.bezierCurveTo(...moved.slice(i, i + 6))
    ctx.stroke()
    ctx.setLineDash([])
  }
  const drawShadow = (points) => drawThread(points, 7, 6, 'rgba(5, 10, 25, 0.34)')
  const drawGold = (points) => {
    drawThread(points, 0, 6, '#94661f')
    drawThread(points, 0, 4, '#dcae55')
    drawThread(points, 0, 1.8, '#f8e2a8', [5, 4])
  }

  // base 是下層的畫布，先畫針，再把同一個位置的布蓋回來
  drawShadow(THREAD_IN)
  drawShadow(THREAD_OUT)
  drawGold(THREAD_OUT)
  drawNeedleAndThread(ctx, { tip: [640, 372], angle: Math.atan2(-240, 211), lift: 0 })

  // 蓋一小塊布在針上面，看起來像穿過布
  ctx.save()
  ctx.beginPath()
  ctx.ellipse(690, 316, 24, 11, -0.85, 0, FULL_CIRCLE)
  ctx.clip()
  ctx.drawImage(base, 0, 0, 1000, 1000)
  ctx.restore()
  drawGold(THREAD_IN)
}
