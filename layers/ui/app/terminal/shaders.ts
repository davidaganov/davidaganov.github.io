// The home preset uses a fixed grid. Include cells beyond the viewport for barrel
// distortion, horizontal glitches and the glow kernel (x -5..40, y -3..20).
export const CELL_WIDTH = 46
export const CELL_HEIGHT = 24

export const vertex = `#version 300 es
out vec2 vUv;
void main() {
  vUv = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}
`

const common = `#version 300 es
precision highp float;
uniform float iTime;
uniform float uScale;
uniform vec2 grid;
const ivec2 padding = ivec2(5, 3);
float time;
out vec4 color;
`

export const cells =
  common +
  `
uniform vec2 uMouse;
uniform float uNoiseAmp;
uniform float uPageLoadProgress;
const float uMouseStrength = 0.3;

float noise(vec2 p)
{
  return sin(p.x * 10.0) * sin(p.y * (3.0 + sin(time * 0.090909))) + 0.2;
}

mat2 rotate(float angle)
{
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c);
}

float fbm(vec2 p)
{
  p *= 1.1;
  float f = 0.0;
  float amp = 0.5 * uNoiseAmp;

  mat2 rotation = rotate(time * 0.02);
  f += amp * noise(p);
  p = rotation * p * 2.0;
  amp *= 0.454545; // 1/2.2

  f += amp * noise(p);
  p = rotation * p * 2.0;
  amp *= 0.454545;

  f += amp * noise(p);

  return f;
}

float pattern(vec2 p) {
  vec2 offset1 = vec2(1.0);
  vec2 offset0 = vec2(0.0);
  mat2 rot01 = rotate(0.1 * time);
  mat2 rot1 = rotate(0.1);

  vec2 q = vec2(fbm(p + offset1), fbm(rot01 * p + offset1));
  vec2 r = vec2(fbm(rot1 * q + offset0), fbm(q + offset0));
  return fbm(p + r);
}

void main(){
    time = iTime * 0.333333;
    // Keep grid division uniform-based to preserve the original reveal hash.
    vec2 s = (floor(gl_FragCoord.xy) - vec2(padding)) / grid;
    float intensity = pattern(s * 0.1) * 1.3 - 0.03;

    vec2 mouseWorld = uMouse * uScale;
    float distToMouse = distance(s, mouseWorld);
    float mouseInfluence = exp(-distToMouse * 8.0) * uMouseStrength * 10.0;
    intensity += mouseInfluence;

    float ripple = sin(distToMouse * 20.0 - iTime * 5.0) * 0.1 * mouseInfluence;
    intensity += ripple;

    if(uPageLoadProgress < 1.0){
        float cellRandom = fract(sin(dot(s, vec2(12.9898, 78.233))) * 43758.5453);
        float cellDelay = cellRandom * 0.8;
        float cellProgress = clamp((uPageLoadProgress - cellDelay) / 0.2, 0.0, 1.0);

        float fadeAlpha = smoothstep(0.0, 1.0, cellProgress);
        intensity *= fadeAlpha;
    }

    // Only nine threshold comparisons affect the 5x5 glyph. Store their
    // count exactly in R8, avoiding a floating-point render target.
    float count = 0.;
    for(int n = 0; n <= 8; n++){
      count += step(0.1, intensity - float(n) * 0.0625);
    }
    color = vec4(count / 255., 0., 0., 1.);
}
`

export const screen =
  common +
  `
in vec2 vUv;
uniform highp sampler2D uCells;
uniform float uDigitSize;
uniform float uScanlineIntensity;
uniform float uFlickerAmount;
uniform float uGlitchAmount;
uniform float uCurvature;
uniform vec3 uTint;
uniform float uBrightness;

float digit(vec2 p){
    p *= grid;
    ivec2 cell = ivec2(floor(p)) + padding;
    float count = texelFetch(uCells, cell, 0).r * 255.;
    p = fract(p);
    p *= uDigitSize;

    float px5 = p.x * 5.0;
    float py5 = (1.0 - p.y) * 5.0;
    float x = fract(px5);
    float y = fract(py5);

    float i = floor(py5) - 2.0;
    float j = floor(px5) - 2.0;
    float n = i * i + j * j;

    float isOn = step(n + 0.5, count);
    float brightness = isOn * (0.2 + y * 0.8) * (0.75 + x * 0.25);

    return step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0) * brightness;
}

float onOff(float a, float b, float c)
{
  return step(c, sin(iTime + a * cos(iTime * b))) * uFlickerAmount;
}

float displace(vec2 look)
{
    float y = look.y - mod(iTime * 0.25, 1.0);
    float window = 1.0 / (1.0 + 50.0 * y * y);
    return sin(look.y * 20.0 + iTime) * 0.0125 * onOff(4.0, 2.0, 0.8) * (1.0 + cos(iTime * 60.0)) * window;
}

vec3 getColor(vec2 p){

    float bar = step(mod(p.y + time * 20.0, 1.0), 0.2) * 0.4 + 1.0;
    bar *= uScanlineIntensity;

    float displacement = displace(p);
    p.x += displacement;

    p.x += displacement * (uGlitchAmount - 1.0);

    float middle = digit(p);

    const float off = 0.002;
    float sum = digit(p + vec2(-off, -off)) + digit(p + vec2(0.0, -off)) + digit(p + vec2(off, -off)) +
                digit(p + vec2(-off, 0.0)) + middle + digit(p + vec2(off, 0.0)) +
                digit(p + vec2(-off, off)) + digit(p + vec2(0.0, off)) + digit(p + vec2(off, off));

    vec3 baseColor = vec3(0.9) * middle + sum * 0.1 * vec3(1.0) * bar;
    return baseColor;
}

vec2 barrel(vec2 uv){
  vec2 c = uv * 2.0 - 1.0;
  float r2 = dot(c, c);
  c *= 1.0 + uCurvature * r2;
  return c * 0.5 + 0.5;
}

void main() {
    time = iTime * 0.333333;
    vec2 uv = barrel(vUv);

    vec2 p = uv * uScale;
    vec3 col = getColor(p);

    col *= uTint;
    col *= uBrightness;
    color = vec4(col, max(col.r, max(col.g, col.b)));
}
`
