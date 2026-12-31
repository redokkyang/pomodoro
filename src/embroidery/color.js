// 固定種子的亂數，讓每次畫出來的圖樣都一樣
export function createRandom(seed) {
  let s = seed
  return () => {
    s = Math.imul(s ^ (s >>> 15), s | 1)
    s ^= s + Math.imul(s ^ (s >>> 7), s | 61)
    return ((s ^ (s >>> 14)) >>> 0) / 4_294_967_296
  }
}

// '#ff0000' -> [255, 0, 0]
export function hexToRgb(hex) {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16))
}

// 混合兩個顏色，t 是 0 ~ 1
export function mix(c1, c2, t) {
  const amount = Math.max(0, Math.min(1, t))
  return c1.map((v, i) => v + (c2[i] - v) * amount)
}

// [255, 0, 0] -> 'rgba(255, 0, 0, 1)'
export function rgba(color, alpha = 1) {
  const [r, g, b] = color.map((v) => Math.max(0, Math.min(255, Math.floor(v))))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
