let ctx: AudioContext | null = null

function play(type: OscillatorType, freq: number, dur: number) {
  try {
    ctx ??= new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.12, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + dur)
  } catch { /* 소리 실패는 무시 */ }
}

export const blip = () => play('triangle', 880, 0.08)
export const buzz = () => play('square', 180, 0.15)
export const stamp = () => play('sine', 120, 0.2)
