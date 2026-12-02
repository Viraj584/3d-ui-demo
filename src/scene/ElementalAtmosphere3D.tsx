import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { experienceState } from '../state/experienceStore'

/**
 * Five Distinct Real-Time 3D Elemental Atmospheres driven by the selected Ring (地 水 火 風 空):
 * - Earth (地): Floating sculpted basalt monoliths rising in warm ochre/gold light
 * - Water (水): Expanding concentric glowing water-ripple rings beneath the katana
 * - Fire  (火): Swirling helical vortex of crimson-gold embers & heat rings
 * - Wind  (風): Sweeping emerald wind-streamline arcs & spiraling bamboo leaves
 * - Void  (空): Serene rotating celestial ink Ensō (Zen circle) halo
 */
export function ElementalAtmosphere3D() {
  const earthRef = useRef<THREE.Group>(null)
  const waterRef = useRef<THREE.Group>(null)
  const fireRef = useRef<THREE.Group>(null)
  const windRef = useRef<THREE.Group>(null)
  const voidRef = useRef<THREE.Group>(null)

  const earthRocks = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2
        const radius = 1.9 + (i % 3) * 0.65
        return {
          x: Math.cos(angle) * radius,
          y: (i % 4) * 0.7 - 1.1,
          z: Math.sin(angle) * radius - 1.6,
          sx: 0.18 + (i % 3) * 0.1,
          sy: 0.35 + (i % 4) * 0.18,
          sz: 0.18 + (i % 2) * 0.12,
          phase: i * 0.9,
        }
      }),
    []
  )

  const fireSparks = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        angle: (i / 24) * Math.PI * 2,
        radius: 1.1 + (i % 5) * 0.35,
        heightOffset: (i / 24) * 4.2 - 2.1,
        speed: 0.9 + (i % 4) * 0.35,
        scale: 0.035 + (i % 3) * 0.02,
      })),
    []
  )

  const windLeaves = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => ({
        angle: (i / 20) * Math.PI * 2,
        radius: 1.4 + (i % 4) * 0.5,
        y: (i % 5) * 0.65 - 1.3,
        speed: 1.2 + (i % 3) * 0.45,
      })),
    []
  )

  // Smoothly interpolate visibility scale for each of the 5 elements
  const weights = useRef({ earth: 0, water: 0, fire: 0, wind: 0, void: 1 })

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const damp = 1 - Math.exp(-4.5 * delta)
    const t = state.clock.elapsedTime
    const active = experienceState.ring
    // Keep subtle on Forge Washi studio so the blade stays the clean hero
    const routeMult = experienceState.route === 'forge' ? 0.25 : 1.0

    for (const key of ['earth', 'water', 'fire', 'wind', 'void'] as const) {
      const target = active === key ? routeMult : 0
      weights.current[key] = THREE.MathUtils.lerp(weights.current[key], target, damp)
    }

    // 1. EARTH: Slow floating basalt monoliths
    if (earthRef.current) {
      const w = weights.current.earth
      earthRef.current.visible = w > 0.015
      earthRef.current.scale.setScalar(0.6 + w * 0.4)
      earthRef.current.rotation.y = t * 0.09
      earthRef.current.children.forEach((child, i) => {
        const rock = earthRocks[i]
        if (!rock) return
        child.position.y = rock.y + Math.sin(t * 0.7 + rock.phase) * 0.22 - (1 - w) * 2.5
        child.rotation.x = Math.sin(t * 0.3 + rock.phase) * 0.15
      })
    }

    // 2. WATER: Expanding concentric water ripples
    if (waterRef.current) {
      const w = weights.current.water
      waterRef.current.visible = w > 0.015
      waterRef.current.position.y = -1.45 - (1 - w) * 1.5
      waterRef.current.children.forEach((child, i) => {
        const cycle = (t * 0.35 + i * 0.25) % 1
        const s = 0.55 + cycle * 3.1
        child.scale.set(s, s, 1)
        const mesh = child as THREE.Mesh
        const mat = mesh.material as THREE.MeshStandardMaterial
        if (mat) {
          mat.opacity = Math.sin(cycle * Math.PI) * 0.65 * w
        }
      })
    }

    // 3. FIRE: Swirling helical ember vortex
    if (fireRef.current) {
      const w = weights.current.fire
      fireRef.current.visible = w > 0.015
      fireRef.current.scale.setScalar(0.5 + w * 0.5)
      fireRef.current.children.forEach((child, i) => {
        const sp = fireSparks[i]
        if (!sp) return
        const a = sp.angle + t * sp.speed
        const y = ((sp.heightOffset + t * 1.15 + 2.2) % 4.4) - 2.2
        const r = sp.radius * (1 - Math.abs(y) * 0.12)
        child.position.set(Math.cos(a) * r, y, Math.sin(a) * r - 1.0)
        child.rotation.set(t * 2, a, t)
      })
    }

    // 4. WIND: Spiraling bamboo leaves & wind arcs
    if (windRef.current) {
      const w = weights.current.wind
      windRef.current.visible = w > 0.015
      windRef.current.scale.setScalar(0.55 + w * 0.45)
      windRef.current.rotation.z = Math.sin(t * 0.6) * 0.12
      windRef.current.children.forEach((child, i) => {
        const lf = windLeaves[i]
        if (!lf) return
        const a = lf.angle + t * lf.speed
        child.position.set(
          Math.cos(a) * lf.radius,
          lf.y + Math.sin(t * 1.8 + i) * 0.35,
          Math.sin(a) * lf.radius - 1.2
        )
        child.rotation.set(t * 1.5 + i, a, Math.sin(t + i))
      })
    }

    // 5. VOID: Serene rotating celestial Ensō halo
    if (voidRef.current) {
      const w = weights.current.void
      voidRef.current.visible = w > 0.015
      voidRef.current.scale.setScalar(0.75 + w * 0.25)
      voidRef.current.rotation.z = -t * 0.12
      voidRef.current.rotation.y = Math.sin(t * 0.25) * 0.18
      voidRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh
        const mat = mesh.material as THREE.MeshStandardMaterial
        if (mat) mat.opacity = 0.45 * w
      })
    }
  })

  return (
    <group>
      {/* EARTH (地): Floating Basalt Monoliths */}
      <group ref={earthRef}>
        {earthRocks.map((r, i) => (
          <mesh key={i} position={[r.x, r.y, r.z]}>
            <octahedronGeometry args={[r.sx, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#2b241d' : '#5c4932'}
              emissive="#c8a86b"
              emissiveIntensity={0.14}
              roughness={0.78}
              metalness={0.22}
            />
          </mesh>
        ))}
      </group>

      {/* WATER (水): Expanding Concentric Ripples */}
      <group ref={waterRef} position={[0, -1.45, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[1.0, 0.014, 8, 64]} />
            <meshStandardMaterial
              color="#7ba3b8"
              emissive="#5fa8c8"
              emissiveIntensity={0.75}
              transparent
              opacity={0.5}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* FIRE (火): Swirling Helical Ember Vortex */}
      <group ref={fireRef}>
        {fireSparks.map((sp, i) => (
          <mesh key={i}>
            <tetrahedronGeometry args={[sp.scale, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#e03e2d' : '#f29f3d'}
              emissive={i % 2 === 0 ? '#b82925' : '#e07a24'}
              emissiveIntensity={1.6}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* WIND (風): Spiraling Bamboo Leaves */}
      <group ref={windRef}>
        {windLeaves.map((_, i) => (
          <mesh key={i} scale={[0.18, 0.045, 0.01]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#7fa87a' : '#b2cfad'}
              emissive="#4c7348"
              emissiveIntensity={0.35}
              roughness={0.55}
            />
          </mesh>
        ))}
      </group>

      {/* VOID (空): Celestial Ink Ensō Halo */}
      <group ref={voidRef} position={[0, 0.15, -2.4]}>
        <mesh>
          <torusGeometry args={[1.75, 0.028, 12, 72, Math.PI * 1.78]} />
          <meshStandardMaterial
            color="#e8dfd1"
            emissive="#c8a86b"
            emissiveIntensity={0.35}
            transparent
            opacity={0.45}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[0, 0, 1.2]}>
          <torusGeometry args={[2.05, 0.01, 8, 72, Math.PI * 1.55]} />
          <meshStandardMaterial
            color="#b82925"
            emissive="#b82925"
            emissiveIntensity={0.5}
            transparent
            opacity={0.35}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  )
}
