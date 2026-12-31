import { DITHER_FIELD_MAX_COLORS, DITHER_FIELD_MAX_WAVES } from "./dither-field-uniforms";

export const ditherFieldMeta = {
  maxColorCount: DITHER_FIELD_MAX_COLORS,
} as const;

// One buffer pixel is one dither cell: `DitherField` sizes the buffer to the cells and the browser scales it up.
export const ditherFieldFragmentShader = `#version 300 es
precision highp float;

uniform vec4 u_colors[${DITHER_FIELD_MAX_COLORS}];
uniform float u_colorsCount;
uniform vec4 u_colorLight;
uniform vec4 u_colorTop;
uniform vec4 u_colorShape;

uniform float u_waves;
uniform float u_waveTop;
uniform float u_waveGap;
uniform float u_swell;
uniform float u_frequency;
uniform float u_bowl;
uniform float u_slant;
uniform float u_cross;
uniform float u_puff;
uniform float u_shade;
uniform float u_depth;
uniform float u_softness;
uniform float u_ruffle;
uniform float u_seed;

uniform float u_shape;
uniform float u_shapeX;
uniform float u_shapeY;
uniform float u_shapeSize;
uniform float u_shapeTurn;
uniform float u_shapeShade;
uniform float u_shapeSoftness;
uniform float u_shapeTint;

uniform float u_colorAngle;
uniform float u_colorShift;
uniform float u_colorBlend;

uniform float u_grid;
uniform float u_gridSize;
uniform float u_gridStrength;

uniform float u_tones;
uniform float u_clearTop;
uniform float u_fadeTop;

uniform float u_time;
// mediump to match the library's vertex shader: a precision mismatch fails to link.
uniform mediump vec2 u_resolution;

in vec2 v_objectUV;
out vec4 fragColor;

#define TAU 6.28318530718
#define MAX_WAVES ${DITHER_FIELD_MAX_WAVES}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(
    mix(hash(i), hash(i + vec2(1., 0.)), u.x),
    mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x),
    u.y
  );
}

// 8x8 Bayer thresholds, 0..1.
float bayer(ivec2 cell) {
  int value = 0;
  for (int level = 0; level < 3; level++) {
    int x = (cell.x >> level) & 1;
    int y = (cell.y >> level) & 1;
    value += (y == 0 ? 2 * x : 3 - 2 * x) << (4 - 2 * level);
  }
  return (float(value) + 0.5) / 64.;
}

float waveAt(float x, float i, float t) {
  float phase = i * 2.4 + u_seed * 1.7;
  float way = mod(i, 2.) < 0.5 ? 1. : -1.;
  float k = u_frequency * (1. + 0.17 * i);
  float wave = 0.7 * sin(TAU * k * x + phase + way * t)
    + 0.3 * sin(TAU * k * 1.9 * x - phase * 1.3 - 0.7 * way * t);
  float side = 2. * x - 1.;
  return u_waveTop + u_waveGap * i - u_bowl * (side * side - 0.33) - (u_slant + way * u_cross) * (x - 0.5) - u_swell * wave;
}

// A string of round heads along a wave, 0 between them to 1 on top.
float heads(float x, float i, float t) {
  float at = x * 4.5 * u_frequency + i * 0.43 + u_seed * 0.37 + (mod(i, 2.) < 0.5 ? 0.05 : -0.05) * t;
  float top = 0.;
  for (int k = -1; k <= 1; k++) {
    float id = floor(at) + float(k);
    float roll = hash(vec2(id + 40., i + 1.3 * u_seed));
    float d = (at - id - 0.5 - 0.35 * (roll - 0.5)) / (0.56 + 0.3 * roll);
    top = max(top, (0.65 + 0.35 * roll) * sqrt(max(1. - d * d, 0.)));
  }
  return top;
}

vec2 turned(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(c * p.x + s * p.y, c * p.y - s * p.x);
}

// How much of a leaf from \`root\` toward \`angle\` covers \`p\`.
float leaf(vec2 p, vec2 root, float angle, float len) {
  vec2 q = turned(p - root, angle) / len;
  float width = 0.16 * sin(3.14159 * pow(clamp(q.x, 0., 1.), 0.75));
  float past = max(-q.x, q.x - 1.);
  float d = max(abs(q.y) - width, past);
  float soft = 0.02 + 0.34 * u_shapeSoftness;
  return smoothstep(soft, -0.6 * soft, d) * smoothstep(-0.15, 0.2, q.x);
}

float branch(vec2 p, vec2 root, float angle, float size, float t, float first) {
  float open = 1.;
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float side = mod(fi, 2.) < 0.5 ? 1. : -1.;
    float bend = angle + 0.07 * sin(t * 0.8 + first) + 0.05 * fi * side * 0.3;
    vec2 at = root + vec2(cos(bend), sin(bend)) * size * 0.14 * fi;
    float spread = side * (0.62 - 0.05 * fi) + 0.3 * (hash(vec2(fi + first, 3.7 + u_seed)) - 0.5);
    float sway = 0.09 * sin(t * 1.3 + fi * 1.9 + first);
    float len = size * (0.62 - 0.035 * fi) * (0.8 + 0.4 * hash(vec2(fi, first + u_seed)));
    open *= 1. - 0.75 * leaf(p, at, bend + spread + sway, len);
  }
  return 1. - open;
}

// x: tone, 0 full shade to 1 light. y: how much of the colour is the shape's own.
vec2 field(vec2 p, float aspect, float t) {
  p += u_ruffle * 0.16 * (vec2(
    noise(p * vec2(aspect, 1.) * 3. + vec2(0.23 * t + u_seed, 0.)),
    noise(p * vec2(aspect, 1.) * 3. + vec2(7.7, -0.19 * t + u_seed))
  ) - 0.5);

  float tone = 0.95;
  float own = 0.;
  vec2 centre = vec2(u_shapeX, u_shapeY);
  vec2 q = turned((p - centre) * vec2(aspect, 1.), u_shapeTurn) / u_shapeSize;

  if (u_shape == 1.) {
    float d = length(q) * (1. + 0.012 * sin(t));
    float soft = 0.02 + 0.5 * u_shapeSoftness;
    float disc = smoothstep(1. + soft, 1. - soft, d);
    float halo = exp(-2.2 * max(d - 1., 0.));
    tone = min(tone, 1. - u_shapeShade * max(disc * (0.75 + 0.25 * q.y), 0.35 * halo));
    own = max(disc, smoothstep(0.1, 0.6, halo));
  } else if (u_shape == 2.) {
    // The hollow under a breaking crest: deepest along the far rim, wound inward to nothing.
    float r = length(q);
    float soft = 0.03 + 0.3 * u_shapeSoftness;
    float wound = atan(q.y, q.x) + 2.6 * (1. - r) - 0.12 * sin(t);
    float hollow = pow(0.5 + 0.5 * cos(wound), 1.6) * smoothstep(0.12, 0.75, r) * smoothstep(1., 1. - soft, r);
    // Lit all through and just past the rim, against ground a touch darker.
    tone = mix(tone - 0.12 * smoothstep(2.2, 1.2, r), 1., smoothstep(1.5, 1.05, r));
    tone -= u_shapeShade * hollow;
    own = hollow;
  } else if (u_shape == 3.) {
    vec2 a = (p - centre) * vec2(aspect, 1.);
    vec2 c = a + vec2(0., -0.55 * u_shapeSize);
    vec2 b = (p - vec2(1. - u_shapeX, 1.12)) * vec2(aspect, 1.);
    float shade = 1. - (1. - branch(a, vec2(0.), 3.14159 - u_shapeTurn, u_shapeSize, t, 0.))
      * (1. - branch(c, vec2(0.), 3.14159 - u_shapeTurn, u_shapeSize * 0.8, t, 5.))
      * (1. - branch(b, vec2(0.), -0.62, u_shapeSize * 0.85, t, 11.));
    tone -= u_shapeShade * shade;
    // Light coming through at a slant.
    tone -= 0.14 * u_shapeShade * noise(turned(p * vec2(aspect, 1.), -0.6) * vec2(1.6, 6.) + 0.1 * t);
    own = shade;
  } else if (u_shape == 4.) {
    float side = min(p.x, 1. - p.x);
    float near = smoothstep(u_shapeSize * 0.5, 0., side);
    float folds = p.x * 24. + 1.1 * sin(p.y * 5. + 0.8 * t + u_seed) + 0.6 * sin(p.y * 11. - t);
    float pleat = mix(pow(0.5 + 0.5 * sin(folds * 2.), 1.6), 0.6, u_shapeSoftness * 0.6);
    float hang = smoothstep(-0.05, 0.2, p.y) * (1. - smoothstep(u_shapeY, u_shapeY + 0.35, p.y));
    tone -= u_shapeShade * near * pleat * hang;
    own = near * hang;
  } else if (u_shape == 5.) {
    float r = length(q);
    float ring = 0.5 - 0.5 * cos(TAU * (r * 3. - 0.12 * t));
    float near = smoothstep(2.4, 0.3, r);
    tone -= u_shapeShade * mix(pow(ring, 1.8), ring, u_shapeSoftness) * near;
    own = near;
  }

  for (int i = 0; i < MAX_WAVES; i++) {
    float fi = float(i);
    if (fi >= u_waves) break;
    float down = p.y - waveAt(p.x, fi, t);
    if (u_puff > 0.) down += u_puff * (heads(p.x, fi, t) - 0.5);
    float over = smoothstep(-u_softness, u_softness, down);
    float weight = u_waves > 1.5 ? mix(0.55, 1., fi / (u_waves - 1.)) : 1.;
    // Each wave deepens and thins along its length, so no two read as copies.
    float along = 0.8 + 0.2 * sin(p.x * 5. + fi * 2.1 + u_seed + 0.4 * t);
    float shade = u_shade * weight * along * pow(smoothstep(0., u_depth * mix(1., 0.6, weight), down), 0.65);
    tone = mix(tone, 1. - shade, over);
    own *= 1. - over * smoothstep(0., 0.35, down / u_depth + 0.2);
  }
  return vec2(clamp(tone, 0., 1.), clamp(own, 0., 1.) * u_shapeTint);
}

vec4 stopAt(float i) {
  return u_colors[int(clamp(i, 0., u_colorsCount - 1.))];
}

vec2 toFrame(vec2 cell, vec2 extent) {
  vec2 uv = cell / extent + 0.5;
  return vec2(uv.x, 1. - uv.y);
}

void main() {
  float aspect = u_resolution.x / u_resolution.y;
  // v_objectUV runs across a square covering the frame; this is how much of it the frame shows.
  vec2 extent = aspect > 1. ? vec2(1., 1. / aspect) : vec2(aspect, 1.);
  // Counted from the top left, so the pattern holds there as the frame is resized.
  ivec2 cell = ivec2(gl_FragCoord.x, u_resolution.y - gl_FragCoord.y);
  float screenY = (float(cell.y) + 0.5) / u_resolution.y;
  float t = u_time * 0.35;

  vec2 p = toFrame(v_objectUV, extent);
  vec2 drawn = field(p, aspect, t);
  float tone = drawn.x;

  int size = int(u_gridSize);
  ivec2 line = ivec2(cell.x % size, (cell.y + size / 2) % size);
  if (u_grid == 1. && line.x < 2 && line.y < 2) tone = mix(tone, 1., min(2. * u_gridStrength, 1.));
  if (u_grid == 2. && ((line.x == 0 && line.y % 3 == 0) || (line.y == 0 && line.x % 3 == 0))) tone += u_gridStrength;
  if (u_grid == 3.) {
    vec2 toMiddle = vec2(float(size / 2 - line.x), float(line.y - size / 2));
    vec2 pane = p + vec2(toMiddle.x, -toMiddle.y) / u_resolution;
    ivec2 at = (cell + ivec2(0, size / 2)) / size;
    tone = mix(tone, field(pane, aspect, t).x + 0.05 * (float((at.x + at.y) % 2) - 0.5), u_gridStrength);
  }

  float open = smoothstep(u_clearTop, u_clearTop + max(u_fadeTop, 0.001), screenY);
  if (u_clearTop <= 0.) open = 1.;
  float steps = u_tones - 1.;
  // Just past a whole step, so no threshold breaks the flat strip.
  float flat_ = (floor(steps * 0.5 + 0.01) - 0.008) / (steps * 0.98);
  tone = mix(flat_, clamp(tone, 0., 1.), open);
  float level = clamp(floor(tone * steps * 0.98 + 0.01 + bayer(cell)), 0., steps);

  // Colours are dithered into one another too, on the same cells shifted, never blended.
  vec2 along = vec2(cos(u_colorAngle), sin(u_colorAngle));
  float reach = abs(along.x) + abs(along.y);
  float place = dot(p - 0.5, along) / reach + 0.5 + 0.5 * u_colorShift + 0.12 * (noise(p * 2.5 + 0.15 * t) - 0.5);
  float x = clamp(place, 0., 1.) * (u_colorsCount - 1.);
  float part = smoothstep(0.5 - 0.5 * u_colorBlend, 0.5 + 0.5 * u_colorBlend, fract(x));
  vec4 hue = stopAt(floor(x) + (part > bayer(cell + 3) ? 1. : 0.));
  if (drawn.y > bayer(cell + ivec2(5, 2))) hue = u_colorShape;
  if (1. - open > bayer(cell + ivec2(2, 6))) hue = u_colorTop;

  vec4 col = mix(u_colorLight, hue, pow(1. - level / steps, 1.4));
  fragColor = vec4(col.rgb * col.a, col.a);
}
`;
