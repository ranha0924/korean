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

/** VN 대사 타이핑 블립 — 캐릭터별 음색. 짧고 작게(연타되므로). */
export function voiceBlip(char: 'sori' | 'chief') {
  try {
    ctx ??= new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    // 소리(조수): 밝고 높은 삼각파 / 팀장: 낮고 굵은 사인파
    osc.type = char === 'chief' ? 'sine' : 'triangle'
    osc.frequency.value = char === 'chief' ? 210 : 640
    gain.gain.setValueAtTime(0.05, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.05)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.05)
  } catch { /* 무시 */ }
}
