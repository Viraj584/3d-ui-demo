import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { experienceState } from '../state/experienceStore'
import { FIVE_RINGS } from '../data/story'
import {
  inkBackgroundFragmentShader,
  inkBackgroundVertexShader,
} from './shaders/inkBackgroundShader'
import {
  silkRibbonFragmentShader,
  silkRibbonVertexShader,
} from './shaders/silkRibbonShader'
import {
  inkParticlesFragmentShader,
  inkParticlesVertexShader,
} from './shaders/inkParticlesShader'

const tmpColor = new THREE.Color()

/**
 * Full-screen Sumi-e Ink & Washi Paper Background Plane
 */
export function SumiInkBackground() {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const { size } = useThree()

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uLightMix: { value: 0 },
      uSlash: { value: 0 },
      uTurbulence: { value: 0.5 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(1920, 1080) },
      uAccentColor: { value: new THREE.Color('#B82925') },
    }),
    []
  )

  useFrame((state, rawDelta) => {
    const mat = matRef.current
    if (!mat) return
    const delta = Math.min(rawDelta, 0.05)
    const ringInfo = FIVE_RINGS.find((r) => r.id === experienceState.ring) ?? FIVE_RINGS[4]

    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uScroll.value = experienceState.scroll
    mat.uniforms.uVelocity.value = THREE.MathUtils.lerp(
      mat.uniforms.uVelocity.value,
      experienceState.velocity,
      1 - Math.exp(-8 * delta)
    )
    mat.uniforms.uLightMix.value = THREE.MathUtils.lerp(
      mat.uniforms.uLightMix.value,
      experienceState.lightMix,
      1 - Math.exp(-5 * delta)
    )
    mat.uniforms.uSlash.value = experienceState.slashImpulse
    mat.uniforms.uTurbulence.value = THREE.MathUtils.lerp(
      mat.uniforms.uTurbulence.value,
      ringInfo.turbulence,
      1 - Math.exp(-4 * delta)
    )
    mat.uniforms.uPointer.value.set(experienceState.pointerX, experienceState.pointerY)
    mat.uniforms.uResolution.value.set(size.width, size.height)

    tmpColor.set(ringInfo.accent)
    mat.uniforms.uAccentColor.value.lerp(tmpColor, 1 - Math.exp(-4 * delta))
  })

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={inkBackgroundVertexShader}
        fragmentShader={inkBackgroundFragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}

/**
 * Lusion-style Houdini-inspired Flowing Silk Sash Ribbons
 */
export function FlowingSilkRibbons() {
  const mat1Ref = useRef<THREE.ShaderMaterial>(null)
  const mat2Ref = useRef<THREE.ShaderMaterial>(null)

  const uniforms1 = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uTurbulence: { value: 0.5 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPhase: { value: 0.0 },
      uColorA: { value: new THREE.Color('#161312') },
      uColorB: { value: new THREE.Color('#302824') },
      uRimColor: { value: new THREE.Color('#B82925') },
      uOpacity: { value: 0.85 },
      uLightMix: { value: 0 },
    }),
    []
  )

  const uniforms2 = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uTurbulence: { value: 0.5 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPhase: { value: 2.4 },
      uColorA: { value: new THREE.Color('#1d1917') },
      uColorB: { value: new THREE.Color('#473b32') },
      uRimColor: { value: new THREE.Color('#C8A86B') },
      uOpacity: { value: 0.62 },
      uLightMix: { value: 0 },
    }),
    []
  )

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const ringInfo = FIVE_RINGS.find((r) => r.id === experienceState.ring) ?? FIVE_RINGS[4]
    const damp = 1 - Math.exp(-5 * delta)

    for (const mat of [mat1Ref.current, mat2Ref.current]) {
      if (!mat) continue
      mat.uniforms.uTime.value = state.clock.elapsedTime
      mat.uniforms.uScroll.value = experienceState.scroll
      mat.uniforms.uVelocity.value = THREE.MathUtils.lerp(
        mat.uniforms.uVelocity.value,
        experienceState.velocity,
        damp
      )
      mat.uniforms.uTurbulence.value = THREE.MathUtils.lerp(
        mat.uniforms.uTurbulence.value,
        ringInfo.turbulence,
        damp
      )
      mat.uniforms.uPointer.value.set(experienceState.pointerX, experienceState.pointerY)
      mat.uniforms.uLightMix.value = THREE.MathUtils.lerp(
        mat.uniforms.uLightMix.value,
        experienceState.lightMix,
        damp
      )
    }
  })

  return (
    <group>
      <mesh position={[0, -0.35, -1.6]} rotation={[0.15, 0.1, -0.22]}>
        <planeGeometry args={[10.5, 0.85, 96, 12]} />
        <shaderMaterial
          ref={mat1Ref}
          vertexShader={silkRibbonVertexShader}
          fragmentShader={silkRibbonFragmentShader}
          uniforms={uniforms1}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0.4, 0.65, -2.5]} rotation={[-0.1, -0.18, 0.16]}>
        <planeGeometry args={[11.5, 0.55, 96, 10]} />
        <shaderMaterial
          ref={mat2Ref}
          vertexShader={silkRibbonVertexShader}
          fragmentShader={silkRibbonFragmentShader}
          uniforms={uniforms2}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

/**
 * GPU Ink Droplets, Vermilion Embers & Floating Petals (480 particles)
 */
export function InkParticles({ count = 480 }: { count?: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null)

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const speeds = new Float32Array(count)
    const phases = new Float32Array(count)
    const kinds = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 14
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 1.2
      scales[i] = 0.55 + Math.random() * 1.45
      speeds[i] = 0.35 + Math.random() * 1.25
      phases[i] = Math.random() * Math.PI * 2
      kinds[i] = Math.random()
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geom.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    geom.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    geom.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1))

    const u = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uTurbulence: { value: 0.5 },
      uSlash: { value: 0 },
      uLightMix: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uAccentColor: { value: new THREE.Color('#C8A86B') },
    }
    return { geometry: geom, uniforms: u }
  }, [count])

  useFrame((state, rawDelta) => {
    const mat = matRef.current
    if (!mat) return
    const delta = Math.min(rawDelta, 0.05)
    const ringInfo = FIVE_RINGS.find((r) => r.id === experienceState.ring) ?? FIVE_RINGS[4]
    const damp = 1 - Math.exp(-5 * delta)

    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uScroll.value = experienceState.scroll
    mat.uniforms.uVelocity.value = THREE.MathUtils.lerp(
      mat.uniforms.uVelocity.value,
      experienceState.velocity,
      damp
    )
    mat.uniforms.uTurbulence.value = THREE.MathUtils.lerp(
      mat.uniforms.uTurbulence.value,
      ringInfo.turbulence,
      damp
    )
    mat.uniforms.uSlash.value = experienceState.slashImpulse
    mat.uniforms.uLightMix.value = THREE.MathUtils.lerp(
      mat.uniforms.uLightMix.value,
      experienceState.lightMix,
      damp
    )
    mat.uniforms.uPointer.value.set(experienceState.pointerX, experienceState.pointerY)
    tmpColor.set(ringInfo.accent)
    mat.uniforms.uAccentColor.value.lerp(tmpColor, damp)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={inkParticlesVertexShader}
        fragmentShader={inkParticlesFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  )
}

/**
 * Procedural Swaying Bamboo Grove Silhouette (emerges in Chapter II)
 */
export function BambooGrove3D() {
  const groupRef = useRef<THREE.Group>(null)

  const stalks = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1
      const x = side * (1.8 + Math.random() * 4.2)
      const z = -1.8 - Math.random() * 5.2
      const radius = 0.045 + Math.random() * 0.04
      const lean = (Math.random() - 0.5) * 0.14
      return { x, z, radius, lean, phase: i * 0.7 }
    })
  }, [])

  useFrame((state, rawDelta) => {
    const g = groupRef.current
    if (!g) return
    const delta = Math.min(rawDelta, 0.05)
    const s = experienceState.scroll
    const route = experienceState.route
    // Visible in Home Chapter II (0.14..0.46) and on the Chronicle sub-page
    const vis =
      route === 'chronicle'
        ? 0.95
        : route === 'home'
          ? THREE.MathUtils.smoothstep(s, 0.1, 0.22) *
            (1 - THREE.MathUtils.smoothstep(s, 0.38, 0.5))
          : 0

    const targetY = THREE.MathUtils.lerp(-9.5, 0, vis)
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, 1 - Math.exp(-4.5 * delta))
    g.rotation.z = Math.sin(state.clock.elapsedTime * 0.65) * 0.025
  })

  return (
    <group ref={groupRef} position={[0, -9.5, 0]}>
      {stalks.map((st, idx) => (
        <group key={idx} position={[st.x, 0, st.z]} rotation={[0, 0, st.lean]}>
          <mesh>
            <cylinderGeometry args={[st.radius * 0.85, st.radius, 11, 10]} />
            <meshStandardMaterial color="#181b17" roughness={0.65} metalness={0.1} />
          </mesh>
          {/* Bamboo nodes */}
          {[-2.5, -0.8, 0.9, 2.6].map((ny) => (
            <mesh key={ny} position={[0, ny, 0]}>
              <torusGeometry args={[st.radius * 1.02, 0.012, 6, 14]} />
              <meshStandardMaterial color="#2a3027" roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/**
 * Monumental Minimal Torii Gate Silhouette (rises in Chapters IV–V)
 */
export function ToriiGate3D() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state, rawDelta) => {
    const g = groupRef.current
    if (!g) return
    const delta = Math.min(rawDelta, 0.05)
    const s = experienceState.scroll
    const route = experienceState.route
    const vis =
      route === 'philosophy'
        ? 1.0
        : route === 'home'
          ? THREE.MathUtils.smoothstep(s, 0.68, 0.88)
          : 0

    const targetY = THREE.MathUtils.lerp(-8.5, -1.65, vis)
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, 1 - Math.exp(-3.8 * delta))
    g.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.04
  })

  return (
    <group ref={groupRef} position={[0, -8.5, -4.6]} scale={1.25}>
      {/* Left & Right Hashira Pillars */}
      <mesh position={[-1.55, 1.8, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 4.4, 16]} />
        <meshStandardMaterial color="#1a1211" roughness={0.55} metalness={0.18} />
      </mesh>
      <mesh position={[1.55, 1.8, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 4.4, 16]} />
        <meshStandardMaterial color="#1a1211" roughness={0.55} metalness={0.18} />
      </mesh>
      {/* Lower Nuki Crossbeam */}
      <mesh position={[0, 3.15, 0]}>
        <boxGeometry args={[4.15, 0.18, 0.18]} />
        <meshStandardMaterial color="#6e1a18" roughness={0.48} metalness={0.15} />
      </mesh>
      {/* Upper Kasagi Lintel */}
      <mesh position={[0, 3.85, 0]}>
        <boxGeometry args={[4.95, 0.26, 0.32]} />
        <meshStandardMaterial color="#161110" roughness={0.45} metalness={0.22} />
      </mesh>
      {/* Center Gakuzuka Plaque */}
      <mesh position={[0, 3.5, 0]}>
        <boxGeometry args={[0.28, 0.52, 0.22]} />
        <meshStandardMaterial color="#c8a86b" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  )
}
