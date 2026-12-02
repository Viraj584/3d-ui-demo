/**
 * GPU-Accelerated Ink Droplets, Crimson Embers & Falling Petals Shader
 * Morphs behavior seamlessly across the 5 Vagabond chapters.
 */
export const inkParticlesVertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;
  attribute float aKind;

  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uTurbulence;
  uniform float uSlash;
  uniform vec2 uPointer;

  varying float vKind;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vKind = aKind;
    vPhase = aPhase;

    vec3 pos = position;

    // Continuous organic wind drift
    float t = uTime * (0.28 + aSpeed * 0.22) + aPhase;
    float windX = sin(t * 0.7 + pos.y * 0.4) * (0.6 + uTurbulence * 0.7);
    float driftY = mod(pos.y - uTime * (0.22 + aSpeed * 0.25) - uScroll * 4.0 + 6.0, 12.0) - 6.0;

    pos.x += windX + sin(uTime * 0.4 + aPhase) * 0.35;
    pos.y = driftY;
    pos.z += cos(t * 0.6 + pos.x * 0.3) * 0.5;

    // Scroll velocity creates dramatic vertical streak motion
    pos.y += uVelocity * 0.25 * aSpeed;

    // Katana slash shockwave scatters nearby particles radially
    pos.x += sin(aPhase * 12.0) * uSlash * 1.4;
    pos.y += cos(aPhase * 9.0) * uSlash * 0.8;

    // Subtle pointer swirl
    vec2 diff = pos.xy - uPointer * 4.5;
    float dist = length(diff);
    pos.xy += normalize(diff + 0.001) * exp(-dist * 0.7) * 0.45;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = aScale * (28.0 + uSlash * 18.0) / max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(size, 1.5, 42.0);

    // Depth-based atmospheric fade
    vAlpha = smoothstep(14.0, 2.5, -mvPosition.z) * smoothstep(-6.0, -4.0, pos.y) * smoothstep(6.0, 4.0, pos.y);
  }
`

export const inkParticlesFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uLightMix;
  uniform vec3 uAccentColor;

  varying float vKind;
  varying float vAlpha;
  varying float vPhase;

  void main() {
    vec2 c = gl_PointCoord - 0.5;

    // Organic petal / ink-drop silhouette (slightly elongated & rotated)
    float angle = vPhase * 6.2831;
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 rc = rot * c;
    rc.x *= 1.55;
    float d = length(rc);

    float shape = smoothstep(0.48, 0.14, d);
    if (shape < 0.02) discard;

    // Mix between vermilion embers, bone-white ash/petals, and gold dust
    vec3 ember = vec3(0.76, 0.18, 0.15);
    vec3 petal = vec3(0.95, 0.91, 0.85);
    vec3 gold  = vec3(0.84, 0.70, 0.44);

    vec3 darkModeCol = vKind < 0.35 ? ember : (vKind < 0.72 ? petal : mix(gold, uAccentColor, 0.4));
    vec3 lightModeCol = vKind < 0.35 ? ember : vec3(0.11, 0.10, 0.10);

    vec3 col = mix(darkModeCol, lightModeCol, uLightMix);
    gl_FragColor = vec4(col, shape * vAlpha * 0.78);
  }
`
