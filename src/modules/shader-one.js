/* ================================================================================
   SHADER ONE: the Digital Sun Core backdrop. Only the shader, its material, its
   full-screen quad and the functions that feed it: no animation loop, no DOM, no
   listeners. modules/backdrop.js connects it to the game
   ================================================================================ */
const SHADER_ONE_VERTEX = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.999999, 1.0);   /* just inside the far plane */
  }
`;

const SHADER_ONE_FRAGMENT = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 u_resolution;
  uniform float u_dpr;
  uniform float u_time;
  uniform float u_bass;
  uniform float u_arms;
  uniform float u_depth;
  uniform vec2 u_mouse;
  uniform vec2 u_shockwave;
  uniform float u_shockwaveTime;

  uniform vec2 u_foldBias;
  uniform vec2 u_juliaOffset;
  uniform vec3 u_colLow;
  uniform vec3 u_colHigh;
  uniform vec3 u_colCore;
  uniform vec3 u_shockColor;

  uniform vec2 u_center;
  uniform float u_opacity;
  uniform float u_cover;

  #define PI 3.14159265359

  vec2 complexMul(vec2 a, vec2 b) {
    return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
  }

  float getFractalDensity(vec2 p, float rot, float arms, float maxDepth) {
    float accum = 0.0;
    float scale = 1.0;
    vec2 z = p;

    float c = cos(rot);
    float s = sin(rot);
    mat2 rotMat = mat2(c, -s, s, c);
    z = rotMat * z;

    for (int i = 0; i < 10; i++) {
      if (float(i) >= maxDepth) break;

      float angle = atan(z.y, z.x);
      float radius = length(z);
      angle = mod(angle + PI / arms, 2.0 * PI / arms) - PI / arms;
      z = vec2(cos(angle), sin(angle)) * radius;

      z = abs(z) - u_foldBias * (1.0 + u_bass * 0.25);
      z = complexMul(z, z) - u_juliaOffset;

      accum += sin(z.x * 4.0 + u_time * 0.4) * cos(z.y * 4.0 - u_time * 0.25) / scale;
      scale *= 1.4;
    }

    return abs(accum);
  }

  void main() {
    vec2 fragCoord = vUv * u_resolution;
    vec2 st = (fragCoord - 0.5 * u_resolution) / max(min(u_resolution.x, u_resolution.y), 1.0);

    vec2 mouseOffset = (u_mouse / max(u_resolution, vec2(1.0)) - 0.5) * 0.25;
    st += mouseOffset - u_center;

    float time = u_time * 0.12;
    float r = length(st);
    if (r > 0.69 && u_shockwaveTime > 0.72) discard;   /* nothing to show out here: skip the fractal */

    float coreGlow = 0.07 / (r + 0.04 + u_bass * 0.15);

    float shockDist = length(fragCoord - u_shockwave) / max(u_dpr, 1.0);
    float shockWave =
      (1.0 - smoothstep(0.0, 35.0, abs(shockDist - u_shockwaveTime * 320.0))) *
      max(0.0, 1.0 - u_shockwaveTime * 1.4);

    float depthParam = clamp(u_depth, 2.0, 10.0);
    float fractalPattern = getFractalDensity(st, time * 0.4, u_arms, depthParam);

    float dust = smoothstep(
      0.93,
      1.0,
      fract(sin(dot(st * r, vec2(12.9898, 78.233))) * 43758.5453)
    );

    vec3 color = mix(u_colLow, u_colHigh, clamp(fractalPattern * 1.4 + r * 0.45, 0.0, 1.0));
    color += u_colCore * coreGlow * (1.0 + u_bass * 1.5);
    color += vec3(0.6, 0.85, 1.0) * dust * (0.08 + u_bass * 0.6);
    color += u_shockColor * shockWave * 2.2;

    /* premultiplied: u_cover says how much of the real sky the core hides (little by day, most of it at night) */
    float fall = clamp(1.0 - r * 1.45, 0.0, 1.0);
    fall *= fall;
    float a = u_opacity * max(fall, shockWave);
    gl_FragColor = vec4(pow(max(color, 0.0), vec3(2.2)) * a, a * u_cover);
    #include <colorspace_fragment>
  }
`;

function createShaderOneMaterial(initial = {}) {
  const v2 = (x, y) => ({ value: new T.Vector2(x, y) }), colour = (r, g, b) => ({ value: new T.Color(r, g, b) });
  return new T.ShaderMaterial({
    vertexShader: SHADER_ONE_VERTEX,
    fragmentShader: SHADER_ONE_FRAGMENT,
    depthTest: true, depthWrite: false, transparent: true, premultipliedAlpha: true, fog: false,
    uniforms: {
      u_resolution: v2(1, 1), u_dpr: { value: 1 }, u_time: { value: 0 }, u_bass: { value: 0 },
      u_arms: { value: initial.arms ?? 3 }, u_depth: { value: initial.depth ?? 5 },
      u_mouse: v2(.5, .5), u_shockwave: v2(-2000, -2000), u_shockwaveTime: { value: 999 },
      u_foldBias: v2(.32, .14), u_juliaOffset: v2(.38, .12),
      u_colLow: colour(.01, .1, .22), u_colHigh: colour(.92, .52, .12), u_colCore: colour(1, .88, .55), u_shockColor: colour(.25, .65, 1),
      u_center: v2(0, .36), u_opacity: { value: 0 }, u_cover: { value: .3 },
    },
  });
}
/* the quad goes in the scene on its own layer, so only the player's camera sees it (not the reflection probe) */
function createShaderOneBackdrop(material) {
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false; mesh.renderOrder = -1000; mesh.visible = false; mesh.layers.set(1);
  return mesh;
}
function resizeShaderOne(material, width, height, dpr = 1) {
  const u = material.uniforms;
  u.u_resolution.value.set(Math.max(1, width * dpr), Math.max(1, height * dpr));
  u.u_dpr.value = dpr;
}
/* x and y in drawing-buffer pixels, counted from the bottom left */
function triggerShaderOneShockwave(material, xPx, yPx) {
  const u = material.uniforms;
  u.u_shockwave.value.set(xPx, yPx);
  u.u_shockwaveTime.value = 0;
}
/* speed scales the clock itself: multiplying inside the shader would make the pattern jump when it changes */
function stepShaderOne(material, dtSeconds, { speed = 1, bass, mouse } = {}) {
  const u = material.uniforms;
  u.u_time.value += dtSeconds * speed;
  u.u_shockwaveTime.value += dtSeconds;
  if (typeof bass === 'number') u.u_bass.value = bass;
  if (mouse) u.u_mouse.value.set(mouse.x, mouse.y);
}
