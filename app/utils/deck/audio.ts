import { clamp, readStorageJson, writeStorageJson } from "./helpers"
import { lucideIcon } from "./icons"
import type { DeckRuntime } from "./types"

const STORAGE_KEY = "pocket.audio.v1"
const MAX_GAIN = 0.55
const BGM_GAIN = 0.38
const AUDIO_BASE = "/pocket/audio/"

interface CueDef {
  files: readonly string[]
  gain: number
  jitter: number
}

const CUES: Record<string, CueDef> = {
  cardSelect: { files: ["card-select-1.ogg", "card-select-2.ogg"], gain: 0.65, jitter: 0.03 },
  cardSlide: { files: ["card-slide-1.ogg", "card-slide-2.ogg"], gain: 0.55, jitter: 0.04 },
  cardDiscard: { files: ["card-discard.ogg"], gain: 0.65, jitter: 0.03 },
  shuffle: { files: ["card-slide-1.ogg", "card-slide-2.ogg"], gain: 0.6, jitter: 0.04 },
  packOpen: { files: ["pack-open.ogg"], gain: 0.65, jitter: 0.02 },
  chip: { files: ["chip-1.ogg", "chip-2.ogg"], gain: 0.72, jitter: 0.02 },
  mult: { files: ["mult.ogg"], gain: 0.68, jitter: 0.015 },
  xmult: { files: ["xmult.ogg"], gain: 0.85, jitter: 0.01 },
  coin: { files: ["coin.ogg"], gain: 0.62, jitter: 0.03 },
  cashout: { files: ["cashout.ogg"], gain: 0.72, jitter: 0.02 },
  uiClick: { files: ["ui-click.ogg"], gain: 0.42, jitter: 0.02 },
  win: { files: ["win.ogg"], gain: 0.7, jitter: 0 },
  error: { files: ["error.ogg"], gain: 0.52, jitter: 0 },
  hot: { files: ["hot.ogg"], gain: 0.62, jitter: 0 }
}

const ICONS = {
  off: lucideIcon("volume-x", 16),
  low: lucideIcon("volume-1", 16),
  high: lucideIcon("volume-2", 16),
  music: lucideIcon("music", 16)
}

interface AudioPrefs {
  volume: number
  muted: boolean
  music: boolean
}

const loadPrefs = (): AudioPrefs => {
  const raw = readStorageJson<Partial<AudioPrefs> | null>(STORAGE_KEY, null)
  const volume =
    typeof raw?.volume === "number" && Number.isFinite(raw.volume) ? clamp(raw.volume, 0, 1) : 0.35
  return { volume, muted: Boolean(raw?.muted), music: raw?.music !== false }
}

export default function audio(B: DeckRuntime, surface: ShadowRoot, signal: AbortSignal): void {
  const L = B.text
  const prefs = loadPrefs()
  const dialog = surface.host.closest?.("dialog") || null
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let bgmGain: GainNode | null = null
  let bgmEl: HTMLAudioElement | null = null
  let bgmFadeTimer: ReturnType<typeof setTimeout> | null = null
  const buffers = new Map<string, AudioBuffer>()
  const loading = new Map<string, Promise<AudioBuffer | null>>()

  const isAudible = () => !prefs.muted && prefs.volume > 0
  const effectiveGain = () => (isAudible() ? Math.pow(prefs.volume, 1.5) * MAX_GAIN : 0)
  const savePrefs = () => writeStorageJson(STORAGE_KEY, prefs)

  const ensureContext = (): AudioContext | null => {
    if (ctx) {
      if (ctx.state === "suspended") void ctx.resume().catch(() => {})
      return ctx
    }
    const win = window as Window & { webkitAudioContext?: typeof AudioContext }
    const Ctor = window.AudioContext || win.webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.gain.value = effectiveGain()
    master.connect(ctx.destination)
    bgmGain = ctx.createGain()
    bgmGain.gain.value = 0
    bgmGain.connect(master)
    return ctx
  }

  const syncGain = () => {
    if (!ctx || !master) return
    master.gain.setTargetAtTime(effectiveGain(), ctx.currentTime, 0.02)
  }

  const ensureBgm = (): HTMLAudioElement | null => {
    if (bgmEl) return bgmEl
    const audioCtx = ensureContext()
    if (!audioCtx || !bgmGain) return null
    bgmEl = new Audio(`${AUDIO_BASE}bgm.mp3`)
    bgmEl.loop = true
    bgmEl.preload = "none"
    audioCtx.createMediaElementSource(bgmEl).connect(bgmGain)
    return bgmEl
  }

  const startBgm = () => {
    if (!prefs.music || !isAudible() || document.hidden || (dialog && !dialog.open)) return
    const el = ensureBgm()
    if (!el || !ctx || !bgmGain) return
    if (bgmFadeTimer) clearTimeout(bgmFadeTimer)
    bgmGain.gain.setTargetAtTime(BGM_GAIN, ctx.currentTime, 0.35)
    if (el.paused) void el.play().catch(() => {})
  }

  const stopBgm = (immediate = false) => {
    if (bgmFadeTimer) clearTimeout(bgmFadeTimer)
    if (!bgmEl) return
    if (immediate || !ctx || !bgmGain || ctx.state !== "running") {
      if (bgmGain && ctx) bgmGain.gain.setValueAtTime(0, ctx.currentTime)
      bgmEl.pause()
      return
    }
    bgmGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
    bgmFadeTimer = setTimeout(() => bgmEl?.pause(), 320)
  }

  const loadBuffer = async (file: string): Promise<AudioBuffer | null> => {
    const cached = buffers.get(file)
    if (cached) return cached
    const inflight = loading.get(file)
    if (inflight) return inflight
    const audioCtx = ensureContext()
    if (!audioCtx) return null
    const promise = fetch(AUDIO_BASE + file)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((data) => (data ? audioCtx.decodeAudioData(data) : null))
      .then((decoded) => {
        if (decoded) buffers.set(file, decoded)
        loading.delete(file)
        return decoded
      })
      .catch(() => {
        loading.delete(file)
        return null
      })
    loading.set(file, promise)
    return promise
  }

  const play = (name: string, opts?: { rate?: number; gain?: number }) => {
    if (!isAudible()) return
    const cue = CUES[name]
    if (!cue) return
    const audioCtx = ensureContext()
    if (!audioCtx || !master) return
    startBgm()
    const file = cue.files[Math.floor(Math.random() * cue.files.length)]!
    const rate = opts?.rate ?? 1
    const gain = opts?.gain ?? 1
    const trigger = (buffer: AudioBuffer | null) => {
      if (!buffer || !ctx || !master || ctx.state === "closed" || !isAudible()) return
      const source = ctx.createBufferSource()
      source.buffer = buffer
      const jitter = cue.jitter ? (Math.random() * 2 - 1) * cue.jitter : 0
      source.playbackRate.value = clamp(rate + jitter, 0.5, 2.2)
      const node = ctx.createGain()
      node.gain.value = cue.gain * gain
      source.connect(node)
      node.connect(master)
      source.start()
    }
    const cached = buffers.get(file)
    if (cached) trigger(cached)
    else void loadBuffer(file).then(trigger)
  }

  const ctl = document.createElement("div")
  ctl.className = "audio-ctl"
  ctl.innerHTML = `
    <div class="audio-panel" hidden>
      <button type="button" class="audio-mute" aria-label="${L.mute}"></button>
      <input type="range" class="audio-slider" min="0" max="100" step="5" aria-label="${L.volume}">
      <span class="audio-pct"></span>
      <button type="button" class="audio-music" aria-label="${L.music}" aria-pressed="${prefs.music}">${ICONS.music}</button>
    </div>
    <button type="button" class="audio-toggle" aria-expanded="false" aria-label="${L.volume}"></button>
  `
  surface.append(ctl)

  const panel = ctl.querySelector(".audio-panel") as HTMLDivElement
  const muteBtn = ctl.querySelector(".audio-mute") as HTMLButtonElement
  const musicBtn = ctl.querySelector(".audio-music") as HTMLButtonElement
  const slider = ctl.querySelector(".audio-slider") as HTMLInputElement
  const pct = ctl.querySelector(".audio-pct") as HTMLSpanElement
  const toggleBtn = ctl.querySelector(".audio-toggle") as HTMLButtonElement

  const renderCtl = () => {
    const val = prefs.muted ? 0 : Math.round(prefs.volume * 100)
    const icon = !isAudible() ? ICONS.off : prefs.volume < 0.5 ? ICONS.low : ICONS.high
    toggleBtn.innerHTML = icon
    muteBtn.innerHTML = icon
    muteBtn.setAttribute("aria-label", val === 0 ? L.unmute : L.mute)
    musicBtn.setAttribute("aria-pressed", String(prefs.music))
    musicBtn.classList.toggle("off", !prefs.music)
    slider.value = String(val)
    pct.textContent = `${val}%`
    ctl.classList.toggle("muted", val === 0)
  }

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation()
    const open = panel.hidden
    panel.hidden = !open
    toggleBtn.setAttribute("aria-expanded", String(open))
    play("uiClick")
  })

  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation()
    if (!isAudible()) {
      prefs.muted = false
      if (prefs.volume <= 0) prefs.volume = 0.35
      syncGain()
      startBgm()
      play("uiClick")
    } else {
      prefs.muted = true
      syncGain()
      stopBgm()
    }
    savePrefs()
    renderCtl()
  })

  musicBtn.addEventListener("click", (e) => {
    e.stopPropagation()
    prefs.music = !prefs.music
    savePrefs()
    renderCtl()
    if (prefs.music) startBgm()
    else stopBgm()
    play("uiClick")
  })

  let lastPreview = 0
  slider.addEventListener("input", () => {
    const value = Number(slider.value) / 100
    prefs.volume = value
    prefs.muted = value <= 0
    savePrefs()
    syncGain()
    renderCtl()
    if (isAudible()) {
      startBgm()
      const now = performance.now()
      if (now - lastPreview > 120) {
        lastPreview = now
        play("uiClick")
      }
    } else {
      stopBgm()
    }
  })

  surface.addEventListener(
    "pointerdown",
    (e) => {
      const target = e.target as Node | null
      if (!panel.hidden && target && !ctl.contains(target)) {
        panel.hidden = true
        toggleBtn.setAttribute("aria-expanded", "false")
      }
      if (!target || !ctl.contains(target)) startBgm()
    },
    { signal }
  )

  dialog?.addEventListener("close", () => stopBgm(), { signal })
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        stopBgm(true)
        if (ctx?.state === "running") void ctx.suspend().catch(() => {})
      } else {
        if (ctx?.state === "suspended") void ctx.resume().catch(() => {})
        startBgm()
      }
    },
    { signal }
  )
  signal.addEventListener("abort", () => {
    stopBgm(true)
    if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {})
  })

  renderCtl()
  B.sound = { play, startBgm, stopBgm, unlock: () => void ensureContext() }
}
