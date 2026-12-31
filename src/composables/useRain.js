import { ref } from 'vue'

// 雨聲是用程式產生的雜訊，不需要音檔
function createRain() {
  const ctx = new AudioContext()
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let low = 0
  for (let i = 0; i < data.length; i++) {
    const noise = Math.random() * 2 - 1
    // 跟前一個值平均，聲音會變得比較低沉
    low = (low + 0.03 * noise) / 1.03
    data[i] = low * 2.2 + noise * 0.05
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const filter = ctx.createBiquadFilter()
  filter.frequency.value = 1500
  const volume = ctx.createGain()
  volume.gain.value = 0
  source.connect(filter).connect(volume).connect(ctx.destination)
  source.start()
  return { ctx, volume }
}

let rain
const isRaining = ref(false)

export function useRain() {
  // 瀏覽器規定要使用者點過才能播放聲音，所以第一次打開時才建立
  function toggleRain(on) {
    rain ??= createRain()
    rain.ctx.resume()
    // 音量慢慢變大、變小
    rain.volume.gain.setTargetAtTime(on ? 0.22 : 0, rain.ctx.currentTime, 0.6)
    isRaining.value = on
  }

  return { isRaining, toggleRain }
}
