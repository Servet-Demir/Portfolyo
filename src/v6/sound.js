import { PaperSound, hashSeed } from './paper-sound'

// Paper foley for v6: one soft flap per gesture (a fold, a slide, a drop), never on hover or scroll.
// On unless the visitor turned it off; browsers only start audio after a click or a key press.

const sfx = new PaperSound({ volume: 0.9 })
const read = () => {
  try {
    return localStorage.getItem('paper-sound') !== '0'
  } catch {
    return true
  }
}
let on = read()

export const paper = {
  get on() {
    return on
  },
  set(v) {
    on = v
    try {
      localStorage.setItem('paper-sound', v ? '1' : '0')
    } catch {
      /* storage blocked */
    }
    sfx.setMuted(!v)
    if (v) sfx.unlock()
  },
  unlock() {
    if (on) sfx.unlock()
  },
  // size 0..1 (a tab .. a page), up = opening or rising; key keeps one sound per gesture
  flap(size, up = true, key = null) {
    if (on) sfx.flap({ size, up, key, seed: key ? hashSeed(key, up ? 1 : 0) : null })
  },
  // the puppet's paper feet, far under the flaps
  step(foot, pan = 0) {
    if (on && sfx.ctx) sfx.step({ surface: 'path', foot, pan })
  },
  // a page dragged over the coil: a rising, crackling rustle that lands in a flap
  turn() {
    if (!on || !sfx.ctx) return
    sfx._play(rustle(sfx.ctx.sampleRate), 0.5, 0.2, sfx.ctx.currentTime)
    setTimeout(() => sfx.flap({ size: 1, up: false, key: 'page' }), 420)
  },
  // the wax seal cracking: two dry clicks and a small thud
  crack() {
    if (!on || !sfx.ctx) return
    sfx._play(clicks(sfx.ctx.sampleRate), 0.55, 0, sfx.ctx.currentTime)
  },
}

// ---- two small synths of our own, mono Float32Arrays played through PaperSound's chain

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// noise, band-limited by a one-pole high pass then low pass, under an envelope and sparse crackle grains
function rustle(sr) {
  const n = Math.floor(sr * 0.55)
  const out = new Float32Array(n)
  const r = rng(Date.now())
  let hp = 0
  let lp = 0
  let prev = 0
  const ah = Math.exp((-2 * Math.PI * 900) / sr)
  const al = Math.exp((-2 * Math.PI * 4200) / sr)
  for (let i = 0; i < n; i++) {
    const t = i / n
    const x = r() * 2 - 1
    hp = ah * (hp + x - prev)
    prev = x
    lp = al * lp + (1 - al) * hp
    const env = Math.sin(Math.PI * Math.min(1, t * 1.25)) ** 1.6
    const grain = r() < 0.004 ? 3 : 1 // a crinkle now and then
    out[i] = lp * env * grain
  }
  return out
}

function clicks(sr) {
  const n = Math.floor(sr * 0.12)
  const out = new Float32Array(n)
  const r = rng(7)
  for (const [at, gain] of [[0, 1], [0.028, 0.7]]) {
    const i0 = Math.floor(at * sr)
    const len = Math.floor(0.006 * sr)
    let prev = 0
    for (let i = 0; i < len && i0 + i < n; i++) {
      const x = r() * 2 - 1
      out[i0 + i] += (x - prev) * gain * (1 - i / len) // first difference: a bright, dry tick
      prev = x
    }
  }
  for (let i = 0; i < Math.floor(0.05 * sr); i++) out[i] += Math.sin((2 * Math.PI * 140 * i) / sr) * 0.35 * Math.exp(-i / (0.012 * sr))
  return out
}
