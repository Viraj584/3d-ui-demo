/**
 * Pure Web Audio API procedural soundscape:
 * - Subtle meditative wind & shakuhachi-inspired drone
 * - Pentatonic koto harmonic chime on chapter/ring interaction
 * - Razor-sharp filtered noise katana slash SFX
 * Zero external audio files required.
 */
class SamuraiAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private droneOsc1: OscillatorNode | null = null
  private droneOsc2: OscillatorNode | null = null
  private noiseNode: AudioBufferSourceNode | null = null
  private enabled = false

  public isEnabled(): boolean {
    return this.enabled
  }

  public toggle(): boolean {
    if (this.enabled) {
      this.disable()
    } else {
      this.enable()
    }
    return this.enabled
  }

  private initContext(): void {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new AudioCtx()
    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = 0.0001
    this.masterGain.connect(this.ctx.destination)

    // Subtle deep bamboo wind drone (D2 + A2 harmonic fifth)
    const droneFilter = this.ctx.createBiquadFilter()
    droneFilter.type = 'lowpass'
    droneFilter.frequency.value = 260
    droneFilter.connect(this.masterGain)

    const droneGain = this.ctx.createGain()
    droneGain.gain.value = 0.14
    droneGain.connect(droneFilter)

    this.droneOsc1 = this.ctx.createOscillator()
    this.droneOsc1.type = 'sine'
    this.droneOsc1.frequency.value = 73.42 // D2
    this.droneOsc1.connect(droneGain)
    this.droneOsc1.start()

    this.droneOsc2 = this.ctx.createOscillator()
    this.droneOsc2.type = 'triangle'
    this.droneOsc2.frequency.value = 110.0 // A2
    const osc2Gain = this.ctx.createGain()
    osc2Gain.gain.value = 0.04
    this.droneOsc2.connect(osc2Gain)
    osc2Gain.connect(droneFilter)
    this.droneOsc2.start()

    // Soft continuous wind bed
    const bufferSize = this.ctx.sampleRate * 3
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1
    }
    this.noiseNode = this.ctx.createBufferSource()
    this.noiseNode.buffer = noiseBuffer
    this.noiseNode.loop = true

    const windFilter = this.ctx.createBiquadFilter()
    windFilter.type = 'bandpass'
    windFilter.frequency.value = 420
    windFilter.Q.value = 2.5

    const windGain = this.ctx.createGain()
    windGain.gain.value = 0.025

    this.noiseNode.connect(windFilter)
    windFilter.connect(windGain)
    windGain.connect(this.masterGain)
    this.noiseNode.start()
  }

  public enable(): void {
    try {
      this.initContext()
      if (!this.ctx || !this.masterGain) return
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime)
      this.masterGain.gain.exponentialRampToValueAtTime(0.65, this.ctx.currentTime + 0.8)
      this.enabled = true
    } catch {
      this.enabled = false
    }
  }

  public disable(): void {
    if (!this.ctx || !this.masterGain) return
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime)
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4)
    this.enabled = false
  }

  /** Play a sharp katana wind-cut sound */
  public playSlash(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime

    // White noise burst swept through resonant highpass/bandpass
    const length = Math.floor(this.ctx.sampleRate * 0.28)
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.25))
    }

    const src = this.ctx.createBufferSource()
    src.buffer = buffer

    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 4.2
    filter.frequency.setValueAtTime(2800, now)
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.24)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.32, now + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26)

    src.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    src.start(now)

    // Metallic steel ring overtone
    const ring = this.ctx.createOscillator()
    ring.type = 'sine'
    ring.frequency.setValueAtTime(1760, now)
    ring.frequency.exponentialRampToValueAtTime(1480, now + 0.35)

    const ringGain = this.ctx.createGain()
    ringGain.gain.setValueAtTime(0.045, now)
    ringGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)

    ring.connect(ringGain)
    ringGain.connect(this.masterGain)
    ring.start(now)
    ring.stop(now + 0.36)
  }

  /** Play a Japanese Hirajoshi pentatonic koto pluck */
  public playChime(index = 0): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return
    const scale = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33] // D Hirajoshi
    const freq = scale[Math.abs(index) % scale.length]
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + 1.15)
  }
}

export const samuraiAudio = new SamuraiAudioEngine()
