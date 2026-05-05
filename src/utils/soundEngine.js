import { Howl, Howler } from 'howler'

// ─── Real Pixabay CDN Audio URLs (CC0 / Royalty-Free) ────────────────────────
const AUDIO = {
  interrogation: 'https://cdn.pixabay.com/audio/2025/08/07/audio_75cf15f804.mp3',
  wrong:         'https://cdn.pixabay.com/audio/2021/08/04/audio_39b5f497b1.mp3',
  victory:       'https://cdn.pixabay.com/audio/2025/09/09/audio_cfe42a23f8.mp3',
  ambient: [
    'https://cdn.pixabay.com/audio/2026/03/20/audio_96c548d32f.mp3',
  ],
}

// ─── Sound Engine ─────────────────────────────────────────────────────────────
class SoundEngine {
  constructor() {
    this._sfxEnabled   = localStorage.getItem('caso-sfx-enabled')     !== 'false'
    this._musicEnabled = localStorage.getItem('caso-music-enabled')   !== 'false'
    this._ctx          = null
    this._ambient      = null
    this._ambientStarted = false
    this._ambientQueued  = false   // waiting for first user click
    this._sfxVolume    = 0.7
    this._musicVolume  = 0.25
    this._howls        = {}
    this._initHowls()
    this._registerClickUnlock()
  }

  // ── Register a one-time document click listener to unlock AudioContext + ambient
  _registerClickUnlock() {
    const unlock = () => {
      // Unlock Web Audio API (needed on iOS / some Chrome versions)
      if (this._ctx && this._ctx.state === 'suspended') {
        this._ctx.resume()
      }
      // Start ambient if it was queued
      if (this._ambientQueued && !this._ambientStarted) {
        this._playAmbient()
      }
      document.removeEventListener('click', unlock)
    }
    document.addEventListener('click', unlock)
  }

  // ── Init real Howl instances ───────────────────────────────────────────────
  _initHowls() {
    this._howls.interrogation = new Howl({
      src: [AUDIO.interrogation], volume: this._sfxVolume, html5: true,
    })
    this._howls.wrong = new Howl({
      src: [AUDIO.wrong], volume: this._sfxVolume, html5: true,
    })
    this._howls.victory = new Howl({
      src: [AUDIO.victory], volume: this._sfxVolume, html5: true,
    })
    this._ambient = new Howl({
      src: AUDIO.ambient,
      loop: true,
      volume: 0,
      html5: true,
      onloaderror: (id, err) => console.warn('[Sound] Ambient load error:', err),
      onplayerror: (id, err) => console.warn('[Sound] Ambient play error:', err),
    })
  }

  // ── Web Audio Context (for synthesized sfx) ───────────────────────────────
  get ctx() {
    if (!this._ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (AC) this._ctx = new AC()
    }
    return this._ctx
  }

  _resume() {
    if (this.ctx?.state === 'suspended') this.ctx.resume()
  }

  // ── Getters ───────────────────────────────────────────────────────────────
  get isSfxEnabled()   { return this._sfxEnabled   }
  get isMusicEnabled() { return this._musicEnabled }

  // ── Toggles (called from SettingsScreen) ─────────────────────────────────
  toggleSfx() {
    this._sfxEnabled = !this._sfxEnabled
    localStorage.setItem('caso-sfx-enabled', this._sfxEnabled)
    return this._sfxEnabled
  }

  toggleMusic() {
    this._musicEnabled = !this._musicEnabled
    localStorage.setItem('caso-music-enabled', this._musicEnabled)
    if (this._musicEnabled) {
      // Re-register click unlock in case it was removed
      this._registerClickUnlock()
      this.startAmbient()
    } else {
      this.stopAmbient()
    }
    return this._musicEnabled
  }

  // ── Ambient Music ─────────────────────────────────────────────────────────
  startAmbient() {
    if (!this._musicEnabled) return
    if (this._ambientStarted) return
    
    console.log('[Sound] Solicitando início da música ambiente...')
    this._ambientQueued = true
    
    // Tenta tocar imediatamente
    this._playAmbient()
  }

  _playAmbient() {
    if (!this._musicEnabled || this._ambientStarted) return
    if (!this._ambient) return
    
    // Verifica se o Howl está carregado
    if (this._ambient.state() === 'unloaded') {
      this._ambient.load()
    }

    const id = this._ambient.play()
    
    if (id !== undefined) {
      console.log('[Sound] Música ambiente iniciada com sucesso.')
      this._ambientStarted = true
      this._ambientQueued = false
      this._ambient.fade(0, this._musicVolume, 2500, id)
    } else {
      console.warn('[Sound] Falha ao iniciar música (aguardando interação do usuário).')
    }
  }

  stopAmbient() {
    if (!this._ambientStarted) {
      this._ambientQueued = false
      return
    }
    console.log('[Sound] Parando música ambiente...')
    this._ambientQueued = false
    this._ambient.fade(this._musicVolume, 0, 1200)
    setTimeout(() => {
      this._ambient?.stop()
      this._ambientStarted = false
    }, 1300)
  }

  // ── Real SFX via Howler ───────────────────────────────────────────────────
  interrogation() {
    if (!this._sfxEnabled) return
    this._howls.interrogation?.play()
  }

  wrong() {
    if (!this._sfxEnabled) return
    this._howls.wrong?.play()
  }

  victory() {
    if (!this._sfxEnabled) return
    this._howls.victory?.play()
  }

  // ── Synthesized SFX (Web Audio API) ──────────────────────────────────────
  // Used for light UI interactions that don't warrant a full audio file

  /** Short UI click */
  click() {
    if (!this._sfxEnabled) return
    this._resume()
    const ctx = this.ctx; if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1000, t)
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.04)
    gain.gain.setValueAtTime(0.08, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04)
    osc.connect(gain); gain.connect(ctx.destination)
    osc.start(t); osc.stop(t + 0.05)
  }

  /** Card flip — noise swoosh */
  flip() {
    if (!this._sfxEnabled) return
    this._resume()
    const ctx = this.ctx; if (!ctx) return
    const t = ctx.currentTime
    const bufLen = ctx.sampleRate * 0.1
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(2500, t)
    filter.frequency.exponentialRampToValueAtTime(300, t + 0.1)
    filter.Q.value = 1.2
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.25, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
    noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination)
    noise.start(t); noise.stop(t + 0.11)
  }

  /** Ascending arpeggio — reveal clue */
  reveal() {
    if (!this._sfxEnabled) return
    this._resume()
    const ctx = this.ctx; if (!ctx) return
    ;[523, 659, 784, 1047].forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.08
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
      osc.connect(gain); gain.connect(ctx.destination)
      osc.start(t); osc.stop(t + 0.22)
    })
  }

  /** Notification ping */
  notification() {
    if (!this._sfxEnabled) return
    this._resume()
    const ctx = this.ctx; if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'; osc.frequency.value = 880
    gain.gain.setValueAtTime(0.15, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15)
    osc.connect(gain); gain.connect(ctx.destination)
    osc.start(t); osc.stop(t + 0.18)
  }

  /** Descending doom — defeat fallback if Howl not ready */
  defeat() {
    // Try Howl first, fall back to synth
    if (!this._sfxEnabled) return
    if (this._howls.wrong) {
      this._howls.wrong.play()
      return
    }
    this._resume()
    const ctx = this.ctx; if (!ctx) return
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(200, t)
    osc.frequency.exponentialRampToValueAtTime(50, t + 1.0)
    gain.gain.setValueAtTime(0.3, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1.0)
    osc.connect(gain); gain.connect(ctx.destination)
    osc.start(t); osc.stop(t + 1.1)
  }
}

// ── Singleton export ──────────────────────────────────────────────────────────
export const sfx = new SoundEngine()
