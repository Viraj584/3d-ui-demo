/**
 * Procedural Sumi-e Ink Wash & Washi Paper GLSL Shader
 * Domain-warped FBM ink clouds that react to pointer velocity, scroll velocity,
 * slash impulses, and smoothly invert between obsidian sumi ink and warm washi paper.
 */
export const inkBackgroundVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`

export const inkBackgroundFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uLightMix;
  uniform float uSlash;
  uniform float uTurbulence;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  uniform vec3 uAccentColor;

  // Hash & 2D Value Noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    vec2 pointer = uPointer * 0.5 * aspect;

    // Distance from pointer creates a subtle ink ripple displacement
    float dPointer = length(uv - pointer);
    float ripple = exp(-dPointer * 3.2) * 0.22;

    // Scroll-stretched coordinates for fluid motion feel
    float t = uTime * (0.09 + uTurbulence * 0.05);
    vec2 p = uv * (1.85 + uScroll * 0.45);
    p.y -= uScroll * 1.4;
    p += (uv - pointer) * ripple;
    p.y += uVelocity * 0.14 * sin(uv.x * 4.0 + uTime);

    // Domain warping (Sumi-e ink dispersion in water)
    vec2 q = vec2(
      fbm(p + vec2(0.0, 0.0) + t * 0.4),
      fbm(p + vec2(5.2, 1.3) - t * 0.35)
    );
    vec2 r = vec2(
      fbm(p + 3.2 * q + vec2(1.7, 9.2) + t * 0.25),
      fbm(p + 3.2 * q + vec2(8.3, 2.8) - t * 0.2)
    );
    float ink = fbm(p + 2.6 * r);

    // Subtle paper fiber grain
    float grain = (hash(vUv * uResolution * 0.5 + fract(uTime)) - 0.5) * 0.045;

    // Dark Sumi-e Palette (Obsidian + Charcoal Mist + Subtle Crimson/Ring Accent)
    vec3 darkBase = vec3(0.038, 0.035, 0.032);
    vec3 darkMid  = vec3(0.105, 0.098, 0.092);
    vec3 darkHigh = mix(vec3(0.20, 0.18, 0.16), uAccentColor * 0.55, 0.38);

    vec3 darkCol = mix(darkBase, darkMid, smoothstep(0.18, 0.62, ink));
    darkCol = mix(darkCol, darkHigh, smoothstep(0.58, 0.92, ink * length(q)));

    // Radial moonlit vignette
    float vig = 1.0 - smoothstep(0.25, 1.25, length(uv));
    darkCol += uAccentColor * 0.08 * vig * smoothstep(0.45, 0.85, r.x);

    // Light Washi Paper Palette (Warm Ivory + Sumi Ink Brush Clouds)
    vec3 washiBase = vec3(0.945, 0.922, 0.878);
    vec3 washiInk  = vec3(0.14, 0.13, 0.12);
    float washMask = smoothstep(0.56, 0.86, ink) * 0.28 + smoothstep(0.65, 0.95, r.y) * 0.16;
    vec3 lightCol = mix(washiBase, washiInk, washMask);
    lightCol = mix(lightCol, vec3(0.72, 0.16, 0.14), smoothstep(0.84, 0.98, q.x * r.y) * 0.14);

    // Smooth chapter transition between Obsidian Ink and Washi Paper
    vec3 color = mix(darkCol, lightCol, uLightMix);

    // Katana slash crimson/gold flash wave
    float slashGlow = uSlash * exp(-abs(uv.y - uv.x * 0.45) * 8.0) * 0.45;
    color += vec3(0.78, 0.18, 0.15) * slashGlow;

    color += grain;
    gl_FragColor = vec4(color, 1.0);
  }
`
