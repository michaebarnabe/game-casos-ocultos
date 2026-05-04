import { Howl, Howler } from 'howler'

// ─── Ambient Music (Howler.js via Pixabay CDN) ───────────────────────────────
// Tracks are royalty-free from Pixabay (CC0). Multiple fallbacks for reliability.
const AMBIENT_TRACKS = [
  'https://cdn.pixabay.com/audio/2024/02/28/audio_93e41b79d2.mp3', // Dark Ambient Noir
  'https://cdn.pixabay.com/audio/2023/10/09/audio_5778c2df5a.mp3', // Mystery Suspense
  'https://cdn.pixabay.com/audio/2022/10/30/audio_c8c8a73467.mp3', // Crime Scene
]

// ─── Sound Engine Class ───────────────────────────────────────────────────────
class SoundEngine {
  constructor() {
    this._ctx = null
    this._enabled = localStorage.getItem('caso-sound-enabled') !== 'false'
    this._ambientVolume = 0.18
    this._sfxVolume = 0.4
    this._ambient = null
    this._ambientStarted = false
    this._trackIndex = 0
    this._initAmbient()
  }

  // ── Web Audio Context (lazy init, requires user gesture) ──────────────────
  get ctx() {
    if (!this._ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (AC) this._ctx = new AC()
    }
    return this._ctx
  }

  _resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  // ── Ambient Music ─────────────────────────────────────────────────────────
  _initAmbient() {
    const tryTrack = (index) => {
      if (index >= AMBIENT_TRACKS.length) return
      this._ambient = new Howl({
        src: [AMBIENT_TRACKS[index]],
        loop: true,
        volume: 0,
        html5: true,
        onloaderror: () => tryTrack(index + 1),
        onplayerror: () => tryTrack(index + 1),
      })
    }
    tryTrack(0)
  }

  startAmbient() {
    if (!this._enabled || this._ambientStarted) return
    if (!this._ambient) return
    this._ambientStarted = true
    this._ambient.play()
    this._ambient.fade(0, this._ambientVolume, 3000)
  }

  stopAmbient() {
    if (!this._ambient || !this._ambientStarted) return
    this._ambient.fade(this._ambientVolume, 0, 1500)
    setTimeout(() => {
      this._ambient?.stop()
      this._ambientStarted = false
    }, 1600)
  }

  // ── Toggle Sound ──────────────────────────────────────────────────────────
  toggle() {
    this._enabled = !this._enabled
    localStorage.setItem('caso-sound-enabled', this._enabled)
    if (this._enabled) {
      this.startAmbient()
    } else {
      this.stopAmbient()
      Howler.mute(true)
      setTimeout(() => Howler.mute(false), 100) // reset after stop
    }
    return this._enabled
  }

  get isEnabled() {
    return this._enabled
  }

  // ── SFX: Synthesized via Web Audio API ────────────────────────────────────

  /** Short UI click — high tick */
  click() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1200, t)
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.04)
    gain.gain.setValueAtTime(this._sfxVolume * 0.25, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.05)
  }

  /** Card flip — swoosh with pitch glide */
  flip() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime

    // Noise burst
    const bufferSize = ctx.sampleRate * 0.12
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(2000, t)
    filter.frequency.exponentialRampToValueAtTime(400, t + 0.12)
    filter.Q.value = 1.5

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(this._sfxVolume * 0.3, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(t)
    noise.stop(t + 0.13)
  }

  /** Interrogation ping — low dramatic hit */
  interrogation() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(220, t)
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.3)
    gain.gain.setValueAtTime(this._sfxVolume * 0.5, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.35)
  }

  /** Reveal clue — ascending shimmer */
  reveal() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const notes = [523, 659, 784, 1047] // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.08
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(this._sfxVolume * 0.35, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.22)
    })
  }

  /** Notification — short neutral ping */
  notification() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, t)
    gain.gain.setValueAtTime(this._sfxVolume * 0.3, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.18)
  }

  /** Wrong answer — dissonant low buzz */
  wrong() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    ;[196, 185].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(this._sfxVolume * 0.25, t + i * 0.01)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t + i * 0.01)
      osc.stop(t + 0.42)
    })
  }

  /** Victory — triumphant fanfare */
  victory() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const melody = [
      { freq: 523, t: 0, dur: 0.15 },
      { freq: 659, t: 0.15, dur: 0.15 },
      { freq: 784, t: 0.3, dur: 0.15 },
      { freq: 1047, t: 0.45, dur: 0.5 },
    ]
    melody.forEach(({ freq, t: offset, dur }) => {
      const t = ctx.currentTime + offset
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(this._sfxVolume * 0.5, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + dur + 0.05)
    })
  }

  /** Defeat — descending doom */
  defeat() {
    if (!this._enabled) return
    this._resume()
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(220, t)
    osc.frequency.exponentialRampToValueAtTime(55, t + 1.2)
    gain.gain.setValueAtTime(this._sfxVolume * 0.4, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 1.25)
  }
}

// ── Singleton Export ──────────────────────────────────────────────────────────
export const sfx = new SoundEngine()
