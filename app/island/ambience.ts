import {climate} from './sky'
import { control as c } from '../data'
import { shore } from './land'

export const PREFS_KEY = 'rogor-island-prefs-v1'

export type IslandPrefs = {
 version: 1
 sound: boolean
 volume: number
 night: boolean
}

const DEFAULT_PREFS: IslandPrefs = {
 version: 1,
 sound: false,
 volume: 0.52,
 night: false,
}

export function loadPrefs(): IslandPrefs {
 try {
  const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null')
  if (raw && raw.version === 1) {
   const vol = typeof raw.volume === 'number' && Number.isFinite(raw.volume) ? Math.min(1, Math.max(0, raw.volume)) : 0.52
   return {
    version: 1,
    sound: !!raw.sound,
    volume: vol,
    night: !!raw.night,
   }
  }
 } catch {
  /* ignore unreadable storage */
 }
 return { ...DEFAULT_PREFS }
}

export function savePrefs(prefs: IslandPrefs) {
 try {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
 } catch {
  /* ignore storage errors */
 }
}

type Weights = {
 village: number
 beach: number
 forest: number
 hills: number
 campfire: number
 fountain: number
}

function clamp01(v: number) {
 return v < 0 ? 0 : v > 1 ? 1 : v
}

function smoothstep(edge0: number, edge1: number, x: number) {
 const t = clamp01((x - edge0) / (edge1 - edge0))
 return t * t * (3 - 2 * t)
}

import {winter,fireSite} from './season'
export function regionWeights(x: number, z: number): Weights {
 // Continuous spatial blending across the 4 island regions + local features
 const beach = smoothstep(48, 84, z)
 const hills = smoothstep(-28, -62, z) * (1 - smoothstep(26, 54, x))
 const forest = smoothstep(-18, -50, x) * (1 - beach) * (1 - hills * 0.7)
 const rawSum = beach + hills + forest
 const village = clamp01(1 - Math.min(1, rawSum))
 const total = village + beach + hills + forest || 1
 const s = shore(x, z)
 const coastal = Math.max(beach, 1 - smoothstep(0, 26, s))
 const campfire = 1 - smoothstep(2, 24, Math.min(Math.hypot(x + 3, z + 73),winter?Math.hypot(x-fireSite.x,z-fireSite.z):Infinity))
 const fountain = 1 - smoothstep(2, 16, Math.hypot(x, z))
 return {
  village: village / total,
  beach: clamp01((beach / total) * 0.8 + coastal * 0.35),
  forest: forest / total,
  hills: hills / total,
  campfire,
  fountain,
 }
}

export class IslandAmbience {
 private ctx: AudioContext | null = null
 private master: GainNode | null = null
 private windFilter: BiquadFilterNode | null = null
 private windGain: GainNode | null = null
 private surfFilter: BiquadFilterNode | null = null
 private surfGain: GainNode | null = null
 private noiseBuffer: AudioBuffer | null = null
 private timer: number | null = null
 private enabled = false
 private volume = 0.52
 private night = false
 private nextBird = 0
 private nextRustle = 0
 private nextCrackle = 0
 private nextCricket = 0
 private nextBell = 0
 private melody = 0
 private nextWave = 0
 private smoothW: Weights = { village: 1, beach: 0, forest: 0, hills: 0, campfire: 0, fountain: 0 }
 private smoothNight = 0

 constructor() {
  this.onVisibility = this.onVisibility.bind(this)
  if (typeof document !== 'undefined') {
   document.addEventListener('visibilitychange', this.onVisibility)
  }
 }

 isActive() {
  return this.enabled && !!this.ctx && this.ctx.state === 'running'
 }

 stateSummary() {
  return {
   enabled: this.enabled,
   ctxState: this.ctx?.state ?? 'uninitialized',
   volume: this.volume,
   night: this.night,
   weights: { ...this.smoothW },
  }
 }

 setConfig(enabled: boolean, volume: number, night: boolean, fromGesture = false) {
  this.enabled = enabled
  this.volume = clamp01(volume)
  this.night = night
  if (!enabled) {
   this.pauseAudio()
   return
  }
  if (fromGesture || this.ctx) {
   this.ensureStarted()
   this.syncPlayback()
  }
 }

 unlockFromGesture() {
  if (!this.enabled) return
  this.ensureStarted()
  this.syncPlayback()
 }

 private ensureStarted() {
  if (this.ctx || typeof window === 'undefined') return
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  const ctx = new AudioCtx()
  this.ctx = ctx

  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  this.master = master

  // Shared 6-second soft pink-tinted noise buffer
  const len = ctx.sampleRate * 6
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  for (let i = 0; i < len; i++) {
   const white = Math.random() * 2 - 1
   b0 = 0.997 * b0 + white * 0.029
   b1 = 0.985 * b1 + white * 0.032
   b2 = 0.95 * b2 + white * 0.048
   data[i] = (b0 + b1 + b2 + white * 0.08) * 1.4
  }
  this.noiseBuffer = buf

  // Continuous gentle ambient wind bed (smoothly modulated per region)
  const windSrc = ctx.createBufferSource()
  windSrc.buffer = buf
  windSrc.loop = true
  const windFilter = ctx.createBiquadFilter()
  windFilter.type = 'lowpass'
  windFilter.frequency.value = 460
  const windGain = ctx.createGain()
  windGain.gain.value = 0.02
  windSrc.connect(windFilter).connect(windGain).connect(master)
  windSrc.start()
  this.windFilter = windFilter
  this.windGain = windGain

  // Continuous soft surf bed (fades smoothly with beach/coastal weight)
  const surfSrc = ctx.createBufferSource()
  surfSrc.buffer = buf
  surfSrc.loop = true
  const surfFilter = ctx.createBiquadFilter()
  surfFilter.type = 'lowpass'
  surfFilter.frequency.value = 340
  const surfGain = ctx.createGain()
  surfGain.gain.value = 0
  surfSrc.connect(surfFilter).connect(surfGain).connect(master)
  surfSrc.start()
  this.surfFilter = surfFilter
  this.surfGain = surfGain

  const now = ctx.currentTime
  this.nextBird = now + 0.8
  this.nextRustle = now + 0.5
  this.nextCrackle = now + 0.2
  this.nextCricket = now + 0.4
  this.nextWave = now + 0.3
 }

 private onVisibility() {
  this.syncPlayback()
 }

 private syncPlayback() {
  const ctx = this.ctx
  if (!ctx || !this.master) return
  const hidden = typeof document !== 'undefined' && document.hidden
  if (!this.enabled || hidden) {
   this.pauseAudio()
   return
  }
  if (ctx.state === 'suspended') {
   void ctx.resume()
  }
  this.master.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.22)
  if (this.timer === null && typeof window !== 'undefined') {
   this.tick()
   this.timer = window.setInterval(() => this.tick(), 220)
  }
 }

 private pauseAudio() {
  if (this.timer !== null && typeof window !== 'undefined') {
   window.clearInterval(this.timer)
   this.timer = null
  }
  const ctx = this.ctx
  if (ctx && this.master) {
   this.master.gain.setTargetAtTime(0, ctx.currentTime, 0.08)
   if (ctx.state === 'running') {
    window.setTimeout(() => {
     const hidden = typeof document !== 'undefined' && document.hidden
     if (this.ctx === ctx && (!this.enabled || hidden) && ctx.state === 'running') {
      void ctx.suspend()
     }
    }, 180)
   }
  }
 }

 private tick() {
  const ctx = this.ctx
  if (!ctx || !this.master || !this.noiseBuffer) return
  if (typeof document !== 'undefined' && document.hidden) return
  if (!this.enabled || ctx.state !== 'running') return

  const target = regionWeights(c.x, c.z)
  const blend = 0.14
  for (const k of ['village', 'beach', 'forest', 'hills', 'campfire', 'fountain'] as const) {
   this.smoothW[k] += (target[k] - this.smoothW[k]) * blend
  }
  this.smoothNight += ((this.night ? 1 : 0) - this.smoothNight) * 0.18

  const t = ctx.currentTime
  const w = this.smoothW
  const n = this.smoothNight

  // Master & continuous beds
  this.master.gain.setTargetAtTime(this.volume, t, 0.2)
  const windLevel = (0.016 * w.village + 0.032 * w.beach + 0.012 * w.forest + 0.028 * w.hills) * (1 - 0.25 * n)
  const windHz = (winter?290:360) + 220 * w.beach + 140 * w.hills - 80 * n
  this.windGain?.gain.setTargetAtTime(windLevel*(1+.48*climate.wind-.24*climate.fog-.12*climate.snow), t, 0.6)
  this.windFilter?.frequency.setTargetAtTime(windHz, t, 0.3)

  const surfBase = 0.055 * w.beach + 0.016 * w.fountain
  this.surfGain?.gain.setTargetAtTime(surfBase, t, 0.35)

  // Slow original bell phrase over a soft octave below. Uses the same mute and visibility gate.
  if(winter && t>=this.nextBell){
   const i=this.melody++%8
   const hz=[587.33,739.99,659.26,440,493.88,659.26,554.37,440][i]
   this.nextBell=t+(i===7?7:i===3?4:1.65)
   for(const ratio of [.5,1,2.01]){
    const osc=ctx.createOscillator(),gain=ctx.createGain()
    osc.frequency.value=hz*ratio
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime((ratio>2?.003:.009)*(.55+w.village*.45),t+(ratio<1?.52:.05))
    gain.gain.exponentialRampToValueAtTime(.00001,t+3.9)
    osc.connect(gain).connect(this.master)
    osc.onended=()=>gain.disconnect()
    osc.start(t)
    osc.stop(t+4)
   }
  }
  // Ocean wave swells
  if (t >= this.nextWave) {
   const dur = 3.2 + Math.random() * 2.4
   this.nextWave = t + dur + 1.2 + Math.random() * 2.5
   if (w.beach > 0.08 && this.surfFilter && this.surfGain) {
    this.surfFilter.frequency.setTargetAtTime(640, t + dur * 0.35, dur * 0.22)
    this.surfFilter.frequency.setTargetAtTime(280, t + dur * 0.72, dur * 0.28)
   }
  }

  // Forest & village leaf rustles
  if (t >= this.nextRustle) {
   const dur = 2.6 + Math.random() * 2.8
   this.nextRustle = t + dur + 1.0 + Math.random() * 3.0
   const rustleAmt = (0.028 * w.forest + 0.011 * w.village + 0.009 * w.hills) * (1 - 0.3 * n)
   if (rustleAmt > 0.002) {
    this.spawnNoiseBurst(t, dur, 950 + 550 * w.forest, 0.9, rustleAmt, (Math.random() - 0.5) * 1.1)
   }
  }

  // Daytime birds (stronger in Village and Whispering Forest)
  if (t >= this.nextBird) {
   this.nextBird = t + 3.5 + Math.random() * 7.5
   const birdAmt = (0.014 * w.forest + 0.011 * w.village + 0.004 * w.hills) * (1 - n * 0.92)
   if (birdAmt > 0.0015) {
    this.spawnBird(t + 0.05, birdAmt, w.forest > 0.4 ? 1900 : 1650)
   }
  }

  // Campfire crackling on Moonlight Hills
  if (t >= this.nextCrackle) {
   this.nextCrackle = t + 0.16 + Math.random() * 0.42
   if (w.campfire > 0.04) {
    this.spawnCrackle(t + 0.02, 0.05 * w.campfire)
   }
  }

  // Nighttime crickets
  if (t >= this.nextCricket) {
   this.nextCricket = t + 0.9 + Math.random() * 1.9
   if (n > 0.12) {
    const cricketAmt = 0.0075 * n * (0.55 + 0.45 * (w.forest + w.hills + w.village * 0.7))
    this.spawnCricket(t + 0.04, cricketAmt)
   }
  }
 }

 private spawnNoiseBurst(t: number, dur: number, hz: number, q: number, vol: number, panVal: number) {
  const ctx = this.ctx
  if (!ctx || !this.master || !this.noiseBuffer) return
  const src = ctx.createBufferSource()
  src.buffer = this.noiseBuffer
  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(hz, t)
  bp.frequency.exponentialRampToValueAtTime(hz * (0.8 + Math.random() * 0.4), t + dur)
  bp.Q.value = q
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(vol, t + dur * 0.42)
  gain.gain.setTargetAtTime(0, t + dur * 0.56, dur * 0.14)
  const pan = ctx.createStereoPanner()
  pan.pan.value = panVal
  src.connect(bp).connect(gain).connect(pan).connect(this.master)
  src.onended = () => pan.disconnect()
  src.start(t, Math.random() * Math.max(0.1, 5.8 - dur), dur)
 }

 private spawnBird(t: number, vol: number, baseHz: number) {
  const ctx = this.ctx
  if (!ctx || !this.master) return
  const pan = ctx.createStereoPanner()
  pan.pan.value = Math.random() * 1.4 - 0.7
  pan.connect(this.master)
  const count = Math.random() < 0.6 ? 2 : 3
  let at = t
  for (let i = 0; i < count; i++) {
   const osc = ctx.createOscillator()
   const gain = ctx.createGain()
   const len = 0.11 + Math.random() * 0.09
   const f = baseHz * (0.9 + Math.random() * 0.24)
   osc.frequency.setValueAtTime(f, at)
   osc.frequency.exponentialRampToValueAtTime(f * (1.12 + Math.random() * 0.16), at + len * 0.45)
   osc.frequency.exponentialRampToValueAtTime(f * (i % 2 ? 0.88 : 1.06), at + len)
   gain.gain.setValueAtTime(0, at)
   gain.gain.linearRampToValueAtTime(vol, at + len * 0.25)
   gain.gain.exponentialRampToValueAtTime(0.0001, at + len)
   osc.connect(gain).connect(pan)
   osc.start(at)
   osc.stop(at + len + 0.02)
   at += len + 0.05 + Math.random() * 0.11
   if (i === count - 1) osc.onended = () => pan.disconnect()
  }
 }

 private spawnCrackle(t: number, vol: number) {
  const ctx = this.ctx
  if (!ctx || !this.master || !this.noiseBuffer) return
  const src = ctx.createBufferSource()
  src.buffer = this.noiseBuffer
  const hp = ctx.createBiquadFilter()
  hp.type = 'bandpass'
  hp.frequency.value = 1400 + Math.random() * 1800
  hp.Q.value = 1.6
  const gain = ctx.createGain()
  const len = 0.035 + Math.random() * 0.055
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(vol * (0.6 + Math.random() * 0.8), t + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
  src.connect(hp).connect(gain).connect(this.master)
  src.onended = () => gain.disconnect()
  src.start(t, Math.random() * 5.5, len)
 }

 private spawnCricket(t: number, vol: number) {
  const ctx = this.ctx
  if (!ctx || !this.master) return
  const pan = ctx.createStereoPanner()
  pan.pan.value = (Math.random() - 0.5) * 1.4
  pan.connect(this.master)
  const f = 3850 + Math.random() * 450
  const pulses = 3 + Math.floor(Math.random() * 2)
  for (let i = 0; i < pulses; i++) {
   const at = t + i * 0.058
   const osc = ctx.createOscillator()
   const gain = ctx.createGain()
   osc.frequency.value = f
   gain.gain.setValueAtTime(0, at)
   gain.gain.linearRampToValueAtTime(vol, at + 0.012)
   gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.042)
   osc.connect(gain).connect(pan)
   osc.start(at)
   osc.stop(at + 0.048)
   if (i === pulses - 1) osc.onended = () => pan.disconnect()
  }
 }

 dispose() {
  if (typeof document !== 'undefined') {
   document.removeEventListener('visibilitychange', this.onVisibility)
  }
  if (this.timer !== null && typeof window !== 'undefined') {
   window.clearInterval(this.timer)
   this.timer = null
  }
  if (this.ctx) {
   void this.ctx.close()
   this.ctx = null
  }
 }
}
