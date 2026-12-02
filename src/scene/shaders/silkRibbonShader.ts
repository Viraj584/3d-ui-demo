/**
 * Houdini-inspired Flowing Silk Sash / Headband Ribbon Shader
 * Real-time GPU vertex-displaced cloth ribbon with wind waves,
 * pointer repulsion, and sumi-ink / crimson rim lighting.
 */
export const silkRibbonVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uTurbulence;
  uniform vec2 uPointer;
  uniform float uPhase;

  varying vec2 vUv;
  varying float vWave;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Multi-frequency traveling cloth waves along ribbon length (x)
    float speed = 1.35 + uTurbulence * 0.85;
    float w1 = sin(pos.x * 1.45 - uTime * speed + uPhase) * 0.34;
    float w2 = cos(pos.x * 2.9 - uTime * (speed * 1.35) + pos.y * 2.0 + uPhase) * 0.14;
    float w3 = sin(pos.x * 0.65 + uScroll * 8.0 + uPhase) * 0.45;

    // Scroll velocity stretches ribbon flutter dramatically
    float flutter = (w1 + w2) * (0.65 + abs(uVelocity) * 0.35 + uTurbulence * 0.3);

    pos.y += flutter + w3 * 0.5;
    pos.z += cos(pos.x * 1.15 - uTime * speed * 0.9 + uPhase) * 0.42;

    // Gentle twist along the length
    float twist = pos.x * 0.25 + sin(uTime * 0.6 + uPhase) * 0.4;
    float cy = cos(twist);
    float sy = sin(twist);
    float ny = pos.y * cy - pos.z * sy;
    float nz = pos.y * sy + pos.z * cy;
    pos.y = ny;
    pos.z = nz;

    // Pointer repulsion in world space
    vec2 pDiff = pos.xy - uPointer * 3.0;
    float pDist = length(pDiff);
    pos.z += exp(-pDist * 0.8) * 0.55;

    vWave = flutter;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * mvPos;
  }
`

export const silkRibbonFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uRimColor;
  uniform float uOpacity;
  uniform float uLightMix;

  varying vec2 vUv;
  varying float vWave;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.4);

    // Taper ends smoothly like frayed brush-stroke silk
    float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    float widthFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);

    // Subtle woven silk striations
    float weave = sin(vUv.x * 180.0) * 0.03 + sin(vUv.y * 60.0) * 0.02;

    vec3 baseCol = mix(uColorA, uColorB, smoothstep(-0.35, 0.45, vWave) + weave);
    // In Washi light mode, deepen the ribbon into dramatic sumi-e ink silk
    vec3 lightModeCol = mix(vec3(0.09, 0.08, 0.08), uRimColor * 0.6, fresnel);
    vec3 col = mix(baseCol + uRimColor * fresnel * 0.85, lightModeCol, uLightMix * 0.85);

    float alpha = edgeFade * widthFade * uOpacity * (0.62 + fresnel * 0.38);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(col, alpha);
  }
`
