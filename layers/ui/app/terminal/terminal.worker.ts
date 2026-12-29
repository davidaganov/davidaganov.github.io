import { createRenderer } from "./renderer"

export type TerminalMessage =
  | { type: "init"; canvas: OffscreenCanvas }
  | { type: "viewport"; width: number; height: number; active: boolean }
  | { type: "mouse"; x: number; y: number }

const start = (canvas: OffscreenCanvas) => {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: false,
    depth: false,
    antialias: false
  })
  if (!gl) {
    self.postMessage("failed")
    return
  }

  const draw = createRenderer(gl, 0.3 + Math.random() * 0.3)
  const offset = Math.random() * 100
  let width = 0
  let height = 0
  let x = 0.5
  let y = 0.5
  let targetX = x
  let targetY = y
  let frame = 0
  let previous = 0
  let elapsed = 0
  let ready = false
  let scale = 1
  let sampleTime = 0
  let sampleFrames = 0

  const resize = () => {
    // Cap very large viewports at 1440p worth of pixels, preserving aspect ratio.
    const ratio = scale * Math.min(1, Math.sqrt((2560 * 1440) / (width * height)))
    const w = Math.max(1, Math.round(width * ratio))
    const h = Math.max(1, Math.round(height * ratio))
    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h
  }

  const sample = (delta: number) => {
    sampleTime += delta
    sampleFrames++
    if (sampleTime < 2000) return
    const fps = (1000 * sampleFrames) / sampleTime
    sampleFrames = sampleTime = 0
    // Use different thresholds to avoid switching resolution on every small dip.
    const next =
      fps < 42 ? Math.max(0.5, scale - 0.25) : fps > 57 ? Math.min(1, scale + 0.25) : scale
    if (next !== scale) {
      scale = next
      resize()
    }
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const delta = previous ? now - previous : 0
    if (delta && delta < 1000 / 90 - 0.5) return
    previous = now
    if (elapsed > 0 && !ready) {
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) {
        self.postMessage("failed")
        cancelAnimationFrame(frame)
        return
      }
      ready = true
      self.postMessage("ready")
    }
    if (delta && elapsed > 2000) sample(delta)
    elapsed += Math.min(delta, 100)
    const damping = 1 - Math.pow(0.92, delta / (1000 / 60))
    x += (targetX - x) * damping
    y += (targetY - y) * damping
    draw((offset + elapsed / 1000) * 0.2, Math.min(1, elapsed / 2000), x, y)
  }

  canvas.addEventListener("webglcontextlost", () => self.postMessage("failed"))

  self.onmessage = ({ data }: MessageEvent<TerminalMessage>) => {
    if (data.type === "mouse") {
      targetX = data.x
      targetY = data.y
    } else if (data.type === "viewport") {
      if (!data.active || !data.width || !data.height) {
        cancelAnimationFrame(frame)
        frame = previous = sampleTime = sampleFrames = 0
        return
      }
      width = data.width
      height = data.height
      resize()
      if (!frame) frame = requestAnimationFrame(tick)
    }
  }
}

self.onmessage = ({ data }: MessageEvent<TerminalMessage>) => {
  if (data.type === "init") start(data.canvas)
}
