import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { experienceState } from '../state/experienceStore'

/* ═══════════════════════════════════════════════════════════════════════════
   1. REALISTIC 3D VOLUMETRIC FIRE SHADER (Blackbody Thermal FBM Flames)
   ═══════════════════════════════════════════════════════════════════════════ */
const fireVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying float vNoise;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float h = uv.y;
    float n = noise(vec2(uv.x * 3.5 + uSeed, h * 3.0 - uTime * 2.4));
    vNoise = n;
    // Organic upward flame billow & taper toward tips
    float sway = (n - 0.5) * 0.55 * h;
    pos.x *= mix(1.0, 0.35, h);
    pos.z *= mix(1.0, 0.35, h);
    pos.x += sway + sin(uTime * 3.2 + h * 4.5 + uSeed) * 0.14 * h;
    pos.z += cos(uTime * 2.7 + h * 4.0 + uSeed) * 0.12 * h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fireFragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uWeight;
  uniform float uSeed;
  varying vec2 vUv;
  varying float vNoise;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec2(1.3, 2.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float radial = 1.0 - abs(uv.x - 0.5) * 2.0;
    float f = fbm(vec2(uv.x * 4.2 + uSeed, uv.y * 3.8 - uTime * 2.2));
    float f2 = fbm(vec2(uv.x * 8.5 - uSeed, uv.y * 6.5 - uTime * 3.4));
    float flame = radial * (1.0 - uv.y * 0.92) + (f * 0.65 + f2 * 0.35) * 0.62 - 0.34;
    float shape = smoothstep(0.05, 0.52, flame) * smoothstep(0.0, 0.12, uv.y) * smoothstep(1.0, 0.65, uv.y);

    if (shape < 0.02 || uWeight < 0.01) discard;

    // Physically inspired blackbody fire gradient: crimson -> orange -> molten gold -> white core
    vec3 col = mix(vec3(0.55, 0.05, 0.02), vec3(0.95, 0.28, 0.04), smoothstep(0.05, 0.42, flame));
    col = mix(col, vec3(1.0, 0.72, 0.18), smoothstep(0.38, 0.72, flame));
    col = mix(col, vec3(1.0, 0.96, 0.82), smoothstep(0.7, 0.95, flame));

    gl_FragColor = vec4(col, shape * uWeight * 0.82);
  }
`

/* ═══════════════════════════════════════════════════════════════════════════
   2. REALISTIC 3D REFLECTIVE WATER SURFACE SHADER (Gerstner + Radial Ripples)
   ═══════════════════════════════════════════════════════════════════════════ */
const waterVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  float waveHeight(vec2 p, float t) {
    float r = length(p);
    // Expanding concentric impact ripples + multi-directional ocean swells
    float ripple = sin(r * 4.8 - t * 3.0) * exp(-r * 0.24) * 0.11;
    float w1 = sin(p.x * 1.6 + p.y * 1.1 + t * 1.6) * 0.045;
    float w2 = cos(p.x * 2.4 - p.y * 2.0 - t * 2.1) * 0.028;
    float w3 = sin((p.x - p.y) * 3.8 + t * 2.6) * 0.014;
    return ripple + w1 + w2 + w3;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 p = pos.xy;
    float h = waveHeight(p, uTime);
    pos.z += h;

    // Finite-difference analytical surface normal for realistic specular reflections
    float eps = 0.06;
    float hx = waveHeight(p + vec2(eps, 0.0), uTime);
    float hy = waveHeight(p + vec2(0.0, eps), uTime);
    vec3 localN = normalize(vec3(h - hx, h - hy, eps));

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    vNormal = normalize(mat3(modelMatrix) * localN);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const waterFragmentShader = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uWeight;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(vec3(0.45, 0.78, 0.55));
    vec3 H = normalize(L + V);

    // Schlick Fresnel + crisp moonlit specular glints
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
    float spec = pow(max(dot(N, H), 0.0), 96.0);
    float crest = smoothstep(0.04, 0.14, vWorldPos.y + 1.55);

    vec3 deepWater = vec3(0.02, 0.09, 0.16);
    vec3 shallowTeal = vec3(0.11, 0.36, 0.50);
    vec3 skyReflect = vec3(0.62, 0.86, 0.96);

    vec3 col = mix(deepWater, shallowTeal, fresnel * 0.75 + crest * 0.3);
    col = mix(col, skyReflect, fresnel * 0.65);
    col += vec3(0.92, 0.97, 1.0) * spec * 1.4;

    // Smooth circular edge falloff so water dissolves cleanly into sumi ink mist
    float dist = length(vUv - 0.5) * 2.0;
    float edgeMask = 1.0 - smoothstep(0.45, 0.98, dist);
    float alpha = edgeMask * uWeight * (0.78 + fresnel * 0.22);

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`

/* ═══════════════════════════════════════════════════════════════════════════
   3. PROCEDURAL SCULPTED BASALT BOULDERS (Earth) & BOTANICAL BAMBOO LEAF (Wind)
   ═══════════════════════════════════════════════════════════════════════════ */
function createBasaltBoulderGeometry(seed: number): THREE.BufferGeometry {
  const geom = new THREE.IcosahedronGeometry(0.42, 3)
  const pos = geom.attributes.position
  const v = new THREE.Vector3()

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const n1 =
      Math.sin(v.x * 4.5 + seed) *
      Math.cos(v.y * 5.2 - seed * 0.7) *
      Math.sin(v.z * 4.8 + seed * 1.3)
    const n2 = Math.sin(v.x * 11.0 + v.y * 9.0 + seed * 2.1) * 0.35
    // Angular chiseled facets + stratified rock ledges
    const disp = 1.0 + n1 * 0.24 + n2 * 0.09
    v.multiplyScalar(disp)
    v.y *= 1.28 // Tall volcanic basalt monolith proportion
    pos.setXYZ(i, v.x, v.y, v.z)
  }

  geom.computeVertexNormals()
  return geom
}

function createBasaltRockTextures(): {
  colorMap: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  const size = 256
  const cCanvas = document.createElement('canvas')
  cCanvas.width = size
  cCanvas.height = size
  const cCtx = cCanvas.getContext('2d')!

  const bCanvas = document.createElement('canvas')
  bCanvas.width = size
  bCanvas.height = size
  const bCtx = bCanvas.getContext('2d')!

  cCtx.fillStyle = '#241e19'
  cCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#808080'
  bCtx.fillRect(0, 0, size, size)

  // Mineral rock grain & pores
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 1 + Math.random() * 4.5
    const shade = 24 + Math.floor(Math.random() * 34)
    cCtx.fillStyle = `rgb(${shade + 6}, ${shade + 2}, ${shade - 2})`
    cCtx.fillRect(x, y, r, r * 0.7)
    const bVal = 70 + Math.floor(Math.random() * 110)
    bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`
    bCtx.fillRect(x, y, r, r)
  }

  // Subtle Kintsugi gold mineral veins running through dark basalt
  cCtx.strokeStyle = 'rgba(204, 168, 102, 0.55)'
  cCtx.lineWidth = 1.5
  for (let k = 0; k < 5; k++) {
    cCtx.beginPath()
    let x = Math.random() * size
    let y = 0
    cCtx.moveTo(x, y)
    while (y < size) {
      x += (Math.random() - 0.5) * 28
      y += 18 + Math.random() * 14
      cCtx.lineTo(x, y)
    }
    cCtx.stroke()
  }

  const colorMap = new THREE.CanvasTexture(cCanvas)
  colorMap.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bCanvas)
  return { colorMap, bumpMap }
}

/** True curved 3D lanceolate bamboo leaf BufferGeometry (arched midrib + pointed tip) */
function createBambooLeafGeometry(): THREE.BufferGeometry {
  const segL = 12
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= segL; i++) {
    const t = i / segL // 0 stem -> 1 pointed tip
    const length = 0.52
    const x = (t - 0.5) * length
    // Natural botanical width profile: narrow stem -> full belly -> sharp lance tip
    const halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.068
    // Graceful downward arch along length
    const archY = Math.sin(t * Math.PI) * 0.055 - t * t * 0.03
    // V-shaped midrib crease across width
    const crease = halfW * 0.22

    // 3 vertices per cross-section: left edge, midrib center, right edge
    positions.push(x, archY + crease, -halfW)
    uvs.push(t, 0)
    positions.push(x, archY, 0)
    uvs.push(t, 0.5)
    positions.push(x, archY + crease, halfW)
    uvs.push(t, 1)
  }

  for (let i = 0; i < segL; i++) {
    const a = i * 3
    const b = (i + 1) * 3
    indices.push(a, b, a + 1, a + 1, b, b + 1)
    indices.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2)
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}

function createBambooLeafTexture(): THREE.CanvasTexture {
  const w = 256
  const h = 64
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, w, 0)
  grad.addColorStop(0, '#274727')
  grad.addColorStop(0.5, '#4c7c48')
  grad.addColorStop(0.88, '#77a86b')
  grad.addColorStop(1, '#a9c78f')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Parallel bamboo leaf venation + bright central midrib
  ctx.strokeStyle = 'rgba(215, 240, 200, 0.22)'
  ctx.lineWidth = 1
  for (let y = 6; y < h; y += 6) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(225, 248, 210, 0.7)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, h / 2)
  ctx.lineTo(w, h / 2)
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function ElementalAtmosphere3D() {
  const earthRef = useRef<THREE.Group>(null)
  const waterRef = useRef<THREE.Group>(null)
  const fireRef = useRef<THREE.Group>(null)
  const windRef = useRef<THREE.Group>(null)
  const voidRef = useRef<THREE.Group>(null)

  const waterMatRef = useRef<THREE.ShaderMaterial>(null)
  const fireMatsRef = useRef<THREE.ShaderMaterial[]>([])
  const emberMatRef = useRef<THREE.PointsMaterial>(null)

  // Procedural geometries & textures
  const { rockGeoms, rockTextures, leafGeom, leafTex, fireEmberGeom } = useMemo(() => {
    const rGeoms = Array.from({ length: 8 }, (_, i) => createBasaltBoulderGeometry(i * 2.17 + 0.5))
    const rTex = createBasaltRockTextures()
    const lGeom = createBambooLeafGeometry()
    const lTex = createBambooLeafTexture()

    // 140 glowing fire embers
    const emberPos = new Float32Array(140 * 3)
    for (let i = 0; i < 140; i++) {
      const a = Math.random() * Math.PI * 2
      const rad = 0.6 + Math.random() * 2.8
      emberPos[i * 3 + 0] = Math.cos(a) * rad
      emberPos[i * 3 + 1] = (Math.random() - 0.5) * 4.8
      emberPos[i * 3 + 2] = Math.sin(a) * rad - 1.3
    }
    const eGeom = new THREE.BufferGeometry()
    eGeom.setAttribute('position', new THREE.BufferAttribute(emberPos, 3))

    return {
      rockGeoms: rGeoms,
      rockTextures: rTex,
      leafGeom: lGeom,
      leafTex: lTex,
      fireEmberGeom: eGeom,
    }
  }, [])

  useEffect(() => {
    return () => {
      rockGeoms.forEach((g) => g.dispose())
      rockTextures.colorMap.dispose()
      rockTextures.bumpMap.dispose()
      leafGeom.dispose()
      leafTex.dispose()
      fireEmberGeom.dispose()
    }
  }, [rockGeoms, rockTextures, leafGeom, leafTex, fireEmberGeom])

  const earthRocks = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2 + 0.35
        const radius = 2.05 + (i % 3) * 0.6
        return {
          x: Math.cos(angle) * radius,
          y: (i % 3) * 0.85 - 0.95,
          z: Math.sin(angle) * radius - 1.9,
          scale: 0.72 + (i % 3) * 0.28,
          phase: i * 1.1,
        }
      }),
    []
  )

  const firePlumes = useMemo(
    () => [
      { pos: [-1.85, -1.35, -1.6] as [number, number, number], scale: [1.55, 2.9, 1.55] as [number, number, number], seed: 1.1 },
      { pos: [1.85, -1.4, -1.7] as [number, number, number], scale: [1.6, 3.0, 1.6] as [number, number, number], seed: 3.7 },
      { pos: [-0.85, -1.6, -2.5] as [number, number, number], scale: [1.8, 3.4, 1.8] as [number, number, number], seed: 5.4 },
      { pos: [0.95, -1.55, -2.4] as [number, number, number], scale: [1.7, 3.2, 1.7] as [number, number, number], seed: 8.2 },
      { pos: [0.0, -1.75, -3.1] as [number, number, number], scale: [2.2, 3.6, 2.2] as [number, number, number], seed: 11.5 },
    ],
    []
  )

  const windLeaves = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        angle: (i / 38) * Math.PI * 2,
        radius: 1.3 + (i % 6) * 0.48,
        y: ((i * 0.37) % 3.6) - 1.7,
        speed: 0.75 + (i % 5) * 0.22,
        tumble: 1.2 + (i % 4) * 0.5,
        scale: 0.75 + (i % 3) * 0.28,
      })),
    []
  )

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWeight: { value: 0 },
    }),
    []
  )

  const weights = useRef({ earth: 0, water: 0, fire: 0, wind: 0, void: 1 })

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const damp = 1 - Math.exp(-4.5 * delta)
    const t = state.clock.elapsedTime
    const active = experienceState.ring
    const routeMult = experienceState.route === 'forge' ? 0.2 : 1.0

    for (const key of ['earth', 'water', 'fire', 'wind', 'void'] as const) {
      const target = active === key ? routeMult : 0
      weights.current[key] = THREE.MathUtils.lerp(weights.current[key], target, damp)
    }

    // 1. EARTH: Sculpted Basalt Monoliths
    if (earthRef.current) {
      const w = weights.current.earth
      earthRef.current.visible = w > 0.015
      earthRef.current.rotation.y = t * 0.07
      earthRef.current.children.forEach((child, i) => {
        const r = earthRocks[i]
        if (!r) return
        child.position.y = r.y + Math.sin(t * 0.55 + r.phase) * 0.18 - (1 - w) * 3.2
        child.rotation.y = t * 0.12 + r.phase
        child.rotation.x = Math.sin(t * 0.3 + r.phase) * 0.12
        child.scale.setScalar(r.scale * (0.4 + w * 0.6))
      })
    }

    // 2. WATER: Realistic Reflective Ripple Plane
    if (waterRef.current && waterMatRef.current) {
      const w = weights.current.water
      waterRef.current.visible = w > 0.015
      waterMatRef.current.uniforms.uTime.value = t
      waterMatRef.current.uniforms.uWeight.value = w
      waterRef.current.position.y = THREE.MathUtils.lerp(-2.5, -1.48, w)
    }

    // 3. FIRE: Volumetric GLSL Flame Plumes + Rising Embers
    if (fireRef.current) {
      const w = weights.current.fire
      fireRef.current.visible = w > 0.015
      fireMatsRef.current.forEach((mat) => {
        if (!mat) return
        mat.uniforms.uTime.value = t
        mat.uniforms.uWeight.value = w
      })
      if (emberMatRef.current) {
        emberMatRef.current.opacity = w * 0.85
      }
      // Animate embers gently rising
      const posAttr = fireEmberGeom.attributes.position as THREE.BufferAttribute
      if (w > 0.02) {
        for (let i = 0; i < posAttr.count; i++) {
          let y = posAttr.getY(i) + delta * (0.9 + (i % 5) * 0.25)
          if (y > 2.6) y = -2.4
          posAttr.setY(i, y)
        }
        posAttr.needsUpdate = true
      }
    }

    // 4. WIND: Curved 3D Botanical Bamboo Leaves
    if (windRef.current) {
      const w = weights.current.wind
      windRef.current.visible = w > 0.015
      windRef.current.children.forEach((child, i) => {
        const lf = windLeaves[i]
        if (!lf) return
        const a = lf.angle + t * lf.speed
        child.position.set(
          Math.cos(a) * lf.radius,
          lf.y + Math.sin(t * 1.4 + i) * 0.35,
          Math.sin(a) * lf.radius - 1.5
        )
        // Aerodynamic leaf flutter & banking
        child.rotation.set(
          Math.sin(t * lf.tumble + i) * 0.8,
          -a + Math.PI * 0.5,
          Math.cos(t * lf.tumble * 0.8 + i) * 0.65
        )
        child.scale.setScalar(lf.scale * w)
      })
    }

    // 5. VOID: Celestial Sculpted Brass & Ink Ensō
    if (voidRef.current) {
      const w = weights.current.void
      voidRef.current.visible = w > 0.015
      voidRef.current.scale.setScalar(0.75 + w * 0.25)
      voidRef.current.rotation.z = -t * 0.1
      voidRef.current.rotation.y = Math.sin(t * 0.25) * 0.16
    }
  })

  return (
    <group>
      {/* EARTH (地): Sculpted Volcanic Basalt Monoliths with Kintsugi Gold Veins */}
      <group ref={earthRef}>
        {earthRocks.map((r, i) => (
          <mesh key={i} geometry={rockGeoms[i]} position={[r.x, r.y, r.z]} castShadow receiveShadow>
            <meshStandardMaterial
              map={rockTextures.colorMap}
              bumpMap={rockTextures.bumpMap}
              bumpScale={0.045}
              roughness={0.82}
              metalness={0.18}
              emissive="#c8a86b"
              emissiveIntensity={0.06}
            />
          </mesh>
        ))}
      </group>

      {/* WATER (水): 96x96 Reflective Gerstner & Concentric Ripple Surface */}
      <group ref={waterRef} position={[0, -1.48, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <planeGeometry args={[12, 12, 96, 96]} />
          <shaderMaterial
            ref={waterMatRef}
            vertexShader={waterVertexShader}
            fragmentShader={waterFragmentShader}
            uniforms={waterUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* FIRE (火): Volumetric GLSL FBM Flame Plumes + Glowing Ember Sparks */}
      <group ref={fireRef}>
        {firePlumes.map((plume, i) => (
          <mesh key={i} position={plume.pos} scale={plume.scale}>
            <planeGeometry args={[1, 1, 20, 28]} />
            <shaderMaterial
              ref={(el) => {
                if (el) fireMatsRef.current[i] = el
              }}
              vertexShader={fireVertexShader}
              fragmentShader={fireFragmentShader}
              uniforms={{
                uTime: { value: 0 },
                uWeight: { value: 0 },
                uSeed: { value: plume.seed },
              }}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
        <points geometry={fireEmberGeom}>
          <pointsMaterial
            ref={emberMatRef}
            color="#ff9436"
            size={0.055}
            transparent
            opacity={0.85}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* WIND (風): 38 Sculpted 3D Curved Botanical Bamboo Leaves */}
      <group ref={windRef}>
        {windLeaves.map((_, i) => (
          <mesh key={i} geometry={leafGeom}>
            <meshPhysicalMaterial
              map={leafTex}
              roughness={0.42}
              metalness={0.04}
              clearcoat={0.28}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* VOID (空): Sculpted Metallic Ink & Brass Celestial Ensō */}
      <group ref={voidRef} position={[0, 0.15, -2.5]}>
        <mesh>
          <torusGeometry args={[1.8, 0.032, 16, 96, Math.PI * 1.78]} />
          <meshPhysicalMaterial
            color="#e8dfd1"
            metalness={0.75}
            roughness={0.25}
            emissive="#c8a86b"
            emissiveIntensity={0.25}
          />
        </mesh>
        <mesh rotation={[0, 0, 1.25]}>
          <torusGeometry args={[2.12, 0.012, 12, 96, Math.PI * 1.5]} />
          <meshStandardMaterial
            color="#b82925"
            emissive="#b82925"
            emissiveIntensity={0.55}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  )
}
