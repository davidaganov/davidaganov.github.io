import { CELL_HEIGHT, CELL_WIDTH, cells, screen, vertex } from "./shaders"

export const createRenderer = (gl: WebGL2RenderingContext, noise: number) => {
  const link = (fragment: string) => {
    const program = gl.createProgram()
    if (!program) throw new Error("WebGL program unavailable")

    const attach = (type: number, source: string) => {
      const shader = gl.createShader(type)
      if (!shader) throw new Error("WebGL shader unavailable")
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }

    attach(gl.VERTEX_SHADER, vertex)
    attach(gl.FRAGMENT_SHADER, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "WebGL link failed")
    }
    return program
  }

  const field = link(cells)
  const display = link(screen)
  const texture = gl.createTexture()
  const target = gl.createFramebuffer()
  if (!texture || !target) throw new Error("WebGL allocation failed")

  gl.disable(gl.DITHER)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, CELL_WIDTH, CELL_HEIGHT)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error("WebGL cell texture unavailable")
  }

  for (const program of [field, display]) {
    gl.useProgram(program)
    gl.uniform2f(gl.getUniformLocation(program, "grid"), 30, 15)
    gl.uniform1f(gl.getUniformLocation(program, "uScale"), 1.15)
  }
  gl.useProgram(display)
  gl.uniform1f(gl.getUniformLocation(display, "uCurvature"), 0.1)
  gl.uniform1f(gl.getUniformLocation(display, "uGlitchAmount"), 0.6)
  gl.uniform1f(gl.getUniformLocation(display, "uFlickerAmount"), 0.4)
  gl.uniform1f(gl.getUniformLocation(display, "uDigitSize"), 1.2)
  gl.uniform1f(gl.getUniformLocation(display, "uBrightness"), 1.1)
  gl.uniform1f(gl.getUniformLocation(display, "uScanlineIntensity"), 0.8)
  gl.uniform3f(gl.getUniformLocation(display, "uTint"), 184 / 255, 126 / 255, 239 / 255)
  const fieldTime = gl.getUniformLocation(field, "iTime")
  const displayTime = gl.getUniformLocation(display, "iTime")
  const mouse = gl.getUniformLocation(field, "uMouse")
  const progress = gl.getUniformLocation(field, "uPageLoadProgress")
  gl.useProgram(field)
  gl.uniform1f(gl.getUniformLocation(field, "uNoiseAmp"), noise)

  return (time: number, reveal: number, x: number, y: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target)
    gl.viewport(0, 0, CELL_WIDTH, CELL_HEIGHT)
    gl.useProgram(field)
    gl.uniform1f(fieldTime, time)
    gl.uniform2f(mouse, x, y)
    gl.uniform1f(progress, reveal)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.useProgram(display)
    gl.uniform1f(displayTime, time)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
