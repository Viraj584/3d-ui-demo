import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { experienceState } from '../state/experienceStore'
import {
  BLADE_LENGTH,
  BLADE_START_Y,
  SORI_RADIUS,
  createCurvedSayaGeometry,
  createSamegawaTexture,
  createShinogiBladeGeometry,
  createTamahaganeTextures,
  createTsubaGeometry,
} from './katanaProcedural'

/**
 * Museum-grade procedural Katana & Saya:
 * - Authentic 6-facet Shinogi-zukuri curved blade with procedural Hamon & Jihada steel grain
 * - Forged iron Tsuba with traditional Hitsu-ana cutouts & aged brass rim
 * - Oval pebbled Samegawa hilt with true crisscrossing diamond Hineri-maki silk wraps
 * - Physically accurate Iaidō unsheathing: the curved Saya rotates tangentially around
 *   the exact Sori arc center (SORI_RADIUS, BLADE_START_Y) so the blade slides out of
 *   the hollow dark Koiguchi mouth with ZERO geometry clipping, then gracefully recedes.
 */
export function Katana3D() {
  const rootRef = useRef<THREE.Group>(null)
  const bladeGroupRef = useRef<THREE.Group>(null)
  const sayaPivotRef = useRef<THREE.Group>(null)
  const sayaDriftRef = useRef<THREE.Group>(null)
  const sayaMatRef = useRef<THREE.MeshPhysicalMaterial>(null)
  const koiguchiMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const sageoMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const kojiriMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const rimLightRef = useRef<THREE.PointLight>(null)

  const {
    bladeGeometry,
    sayaGeometry,
    tsubaGeometry,
    bladeColorMap,
    bladeRoughnessMap,
    bladeBumpMap,
    samegawaMap,
  } = useMemo(() => {
    const { colorMap, roughnessMap, bumpMap } = createTamahaganeTextures()
    return {
      bladeGeometry: createShinogiBladeGeometry(84),
      sayaGeometry: createCurvedSayaGeometry(64, 22),
      tsubaGeometry: createTsubaGeometry(),
      bladeColorMap: colorMap,
      bladeRoughnessMap: roughnessMap,
      bladeBumpMap: bumpMap,
      samegawaMap: createSamegawaTexture(),
    }
  }, [])

  useEffect(() => {
    return () => {
      bladeGeometry.dispose()
      sayaGeometry.dispose()
      tsubaGeometry.dispose()
      bladeColorMap.dispose()
      bladeRoughnessMap.dispose()
      bladeBumpMap.dispose()
      samegawaMap.dispose()
    }
  }, [
    bladeGeometry,
    sayaGeometry,
    tsubaGeometry,
    bladeColorMap,
    bladeRoughnessMap,
    bladeBumpMap,
    samegawaMap,
  ])

  // Hineri-maki diamond wrap positions along the oval Tsuka hilt
  const itoIndices = useMemo(() => Array.from({ length: 10 }, (_, i) => -0.75 - i * 0.095), [])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const t = state.clock.elapsedTime
    const s = experienceState.scroll
    const slash = experienceState.slashImpulse

    if (!rootRef.current || !sayaPivotRef.current || !sayaDriftRef.current) return

    // Route-aware & Chapter-driven sculptural pose choreography
    const route = experienceState.route
    let targetRotX = 0.1
    let targetRotY = -0.35 + s * Math.PI * 1.55
    let targetRotZ = -0.52
    let targetPosX = 0.88
    let targetPosY = -0.08

    if (route === 'forge') {
      // Blade Forge Studio: clean gallery presentation
      targetRotX = 0.06
      targetRotY = 0.28 + Math.sin(t * 0.35) * 0.18
      targetRotZ = -0.22
      targetPosX = -0.05
      targetPosY = 0.08
    } else if (route === 'chronicle') {
      // Chronicle Timeline: poised diagonal sword on right beside timeline dossier
      targetRotX = 0.08
      targetRotY = 0.45 + Math.sin(t * 0.4) * 0.25
      targetRotZ = -0.32
      targetPosX = 1.05
      targetPosY = 0.05
    } else if (route === 'duels') {
      // Duels Gallery: dramatic low-angled combat stance
      targetRotX = 0.14
      targetRotY = -0.55 + Math.sin(t * 0.5) * 0.2
      targetRotZ = -0.82
      targetPosX = 0.25
      targetPosY = 0.02
    } else if (route === 'philosophy') {
      // Philosophy: centered serene vertical balance before the Torii gate
      targetRotX = 0.04
      targetRotY = Math.sin(t * 0.3) * 0.22
      targetRotZ = 0.0
      targetPosX = 0.0
      targetPosY = 0.1
    } else if (s < 0.22) {
      // Home Ch 1: Dramatic diagonal suspension framed cleanly on the right of hero typography
      const k = s / 0.22
      targetRotZ = THREE.MathUtils.lerp(-0.54, -0.2, k)
      targetRotY = THREE.MathUtils.lerp(-0.32, 0.42, k)
      targetPosX = THREE.MathUtils.lerp(0.88, -0.1, k)
    } else if (s < 0.45) {
      // Home Ch 2: Bamboo stillness — upright meditative stance
      const k = (s - 0.22) / 0.23
      targetRotZ = THREE.MathUtils.lerp(-0.2, 0.06, k)
      targetRotY = THREE.MathUtils.lerp(0.42, 1.28, k)
      targetPosX = THREE.MathUtils.lerp(-0.1, 0.42, k)
    } else if (s < 0.7) {
      // Home Ch 3: The Forge (Washi Light Mode) — crisp angled gallery profile
      const k = (s - 0.45) / 0.25
      targetRotZ = THREE.MathUtils.lerp(0.06, -0.16, k)
      targetRotY = THREE.MathUtils.lerp(1.28, 0.22, k)
      targetPosX = THREE.MathUtils.lerp(0.42, 0.04, k)
      targetPosY = 0.05
    } else if (s < 0.88) {
      // Home Ch 4: Ichijoji Duel — aggressive forward-angled slash stance
      const k = (s - 0.7) / 0.18
      targetRotZ = THREE.MathUtils.lerp(-0.16, -1.04, k)
      targetRotY = THREE.MathUtils.lerp(0.22, -0.62, k)
      targetPosX = THREE.MathUtils.lerp(0.04, -0.12, k)
    } else {
      // Home Ch 5: Epilogue — serene vertical balance before Torii gate
      const k = (s - 0.88) / 0.12
      targetRotZ = THREE.MathUtils.lerp(-1.04, 0.0, k)
      targetRotY = THREE.MathUtils.lerp(-0.62, 0.0, k)
      targetPosX = THREE.MathUtils.lerp(-0.12, 0.0, k)
      targetPosY = THREE.MathUtils.lerp(0.0, 0.12, k)
    }

    if (experienceState.katanaPart) {
      targetRotX = 0.05
      targetRotY = 0.18
      targetRotZ = -0.12
      targetPosX = 0
      targetPosY = 0
    }

    const breatheY = Math.sin(t * 1.1) * 0.05
    const slashKickZ = slash * Math.sin(experienceState.slashAngle) * 0.52
    const slashKickY = slash * 0.42
    const damp = 1 - Math.exp(-5.5 * delta)

    rootRef.current.position.x = THREE.MathUtils.lerp(
      rootRef.current.position.x,
      targetPosX + experienceState.pointerX * 0.16,
      damp
    )
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      targetPosY + breatheY + experienceState.pointerY * 0.1,
      damp
    )
    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      targetRotX + experienceState.pointerY * 0.12,
      damp
    )
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      targetRotY + experienceState.pointerX * 0.2 + slashKickY,
      damp
    )
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      targetRotZ + slashKickZ,
      damp
    )

    // ───────────────────────────────────────────────────────────────────
    // PHYSICALLY ACCURATE IAIDŌ ARC UNSHEATHING (ZERO CLIPPING)
    // ───────────────────────────────────────────────────────────────────
    // Stage 1 (s: 0.00 -> 0.03): Koiguchi-o-kiru (subtle thumb-break click)
    // Stage 2 (s: 0.03 -> 0.20): Smooth tangential glide along the exact Sori circle
    // Stage 3 (s: 0.20 -> 0.28): After kissaki clears mouth, saya drifts back & fades out
    // Stage 4 (s: 0.85 -> 0.99): Reverse nōtō (resheathing) cleanly back onto the blade
    let drawProgress = 0
    let fadeOut = 0

    if (experienceState.manualDraw !== null) {
      // Blade Forge Studio: direct user-controlled Iaidō draw (0 = fully sheathed, 1 = fully drawn)
      drawProgress = experienceState.manualDraw * 1.04
      fadeOut = THREE.MathUtils.smoothstep(experienceState.manualDraw, 0.96, 1.0)
    } else if (route === 'chronicle' || route === 'duels') {
      drawProgress = 1.055
      fadeOut = 1
    } else if (route === 'philosophy') {
      drawProgress = 0
      fadeOut = 0
    } else if (s < 0.82) {
      const sealBreak = THREE.MathUtils.smoothstep(s, 0.0, 0.03) * 0.045
      const mainDraw = THREE.MathUtils.smoothstep(s, 0.03, 0.20) * 1.01
      drawProgress = sealBreak + mainDraw
      fadeOut = THREE.MathUtils.smoothstep(s, 0.19, 0.27)
    } else {
      // Smooth nōtō (returning blade to scabbard in Epilogue)
      const resheathe = 1 - THREE.MathUtils.smoothstep(s, 0.86, 0.985)
      drawProgress = resheathe * 1.055
      fadeOut = 1 - THREE.MathUtils.smoothstep(s, 0.82, 0.88)
    }

    // Rotate Saya around the exact Sori circle center (+SORI_RADIUS, BLADE_START_Y, 0)
    // A negative Z rotation slides the curved Saya upward along the exact curved blade path!
    const fullBladeAngle = (BLADE_LENGTH + 0.08) / SORI_RADIUS
    const targetArcAngle = -drawProgress * fullBladeAngle

    sayaPivotRef.current.rotation.z = THREE.MathUtils.lerp(
      sayaPivotRef.current.rotation.z,
      targetArcAngle,
      1 - Math.exp(-7.5 * delta)
    )

    // Only after the tip clears the scabbard mouth does the Saya gently drift into ink mist
    // Preserve the exact (-SORI_RADIUS, -BLADE_START_Y) pivot offset so the Saya never shifts off the Sori arc!
    sayaDriftRef.current.position.z = THREE.MathUtils.lerp(
      sayaDriftRef.current.position.z,
      -fadeOut * 1.2,
      damp
    )
    sayaDriftRef.current.position.y = THREE.MathUtils.lerp(
      sayaDriftRef.current.position.y,
      -BLADE_START_Y + fadeOut * 0.45,
      damp
    )

    const sayaOpacity = Math.max(0, 1 - fadeOut)
    const needsFade = sayaOpacity < 0.99
    sayaPivotRef.current.visible = sayaOpacity > 0.015

    for (const mat of [
      sayaMatRef.current,
      koiguchiMatRef.current,
      sageoMatRef.current,
      kojiriMatRef.current,
    ]) {
      if (!mat) continue
      mat.opacity = sayaOpacity
      if (mat.transparent !== needsFade) {
        mat.transparent = needsFade
        mat.depthWrite = !needsFade
        mat.needsUpdate = true
      }
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = 2.6 + slash * 8.0 + Math.sin(t * 2.0) * 0.25
    }
  })

  return (
    <group ref={rootRef} scale={1.1}>
      {/* Katana Blade + Traditional Fittings + Tsuka Hilt */}
      <group ref={bladeGroupRef}>
        {/* 6-Facet Shinogi-zukuri Heat-Blued Damascus Steel Blade */}
        <mesh geometry={bladeGeometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            map={bladeColorMap}
            roughnessMap={bladeRoughnessMap}
            bumpMap={bladeBumpMap}
            bumpScale={0.008}
            color="#d8e9ff"
            metalness={0.96}
            roughness={0.28}
            clearcoat={0.92}
            clearcoatRoughness={0.08}
            iridescence={0.35}
            iridescenceIOR={1.45}
            reflectivity={1.0}
          />
        </mesh>

        {/* Habaki (Tapered Aged-Brass Blade Collar) */}
        <mesh position={[0, -0.575, 0]} castShadow>
          <boxGeometry args={[0.102, 0.095, 0.044]} />
          <meshStandardMaterial color="#bfa065" metalness={0.92} roughness={0.26} />
        </mesh>

        {/* Upper & Lower Seppa (Oval Brass Spacer Washers) */}
        <mesh position={[0, -0.632, 0]} scale={[1.25, 1, 0.72]}>
          <cylinderGeometry args={[0.068, 0.068, 0.012, 24]} />
          <meshStandardMaterial color="#9f8148" metalness={0.88} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.678, 0]} scale={[1.25, 1, 0.72]}>
          <cylinderGeometry args={[0.068, 0.068, 0.012, 24]} />
          <meshStandardMaterial color="#9f8148" metalness={0.88} roughness={0.28} />
        </mesh>

        {/* Tsuba (Forged Iron Handguard with Hitsu-ana Cutouts & Aged Brass Rim) */}
        <group position={[0, -0.655, 0]}>
          <mesh geometry={tsubaGeometry} castShadow>
            <meshStandardMaterial color="#1d1a18" metalness={0.86} roughness={0.44} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.18, 1, 1]}>
            <torusGeometry args={[0.165, 0.006, 12, 48]} />
            <meshStandardMaterial color="#c8a86b" metalness={0.92} roughness={0.25} />
          </mesh>
        </group>

        {/* Fuchi (Hilt Top Collar) */}
        <mesh position={[0, -0.705, 0]} scale={[1.28, 1, 0.74]}>
          <cylinderGeometry args={[0.042, 0.044, 0.045, 24]} />
          <meshStandardMaterial color="#1b1817" metalness={0.85} roughness={0.38} />
        </mesh>

        {/* Oval Samegawa (Pebbled Stingray-Skin Hilt Core) */}
        <mesh position={[0, -1.21, 0]} scale={[1.25, 1, 0.7]} castShadow>
          <cylinderGeometry args={[0.041, 0.039, 0.98, 24]} />
          <meshStandardMaterial
            map={samegawaMap}
            color="#e5dcc9"
            roughness={0.85}
            metalness={0.04}
          />
        </mesh>

        {/* Authentic Crisscrossing Diamond Hineri-maki Silk Cord Wraps */}
        {itoIndices.map((y, idx) => (
          <group key={idx} position={[0, y, 0]}>
            {/* Forward diagonal silk ribbon wrapping around the oval hilt */}
            <mesh rotation={[Math.PI / 2, 0.46, 0]} scale={[1.34, 0.84, 1.0]}>
              <torusGeometry args={[0.043, 0.0115, 8, 28]} />
              <meshStandardMaterial color="#141211" roughness={0.86} metalness={0.05} />
            </mesh>
            {/* Counter-crossing diagonal silk ribbon forming raised diamond windows */}
            <mesh rotation={[Math.PI / 2, -0.46, 0]} scale={[1.34, 0.84, 1.0]}>
              <torusGeometry args={[0.043, 0.0115, 8, 28]} />
              <meshStandardMaterial color="#1b1817" roughness={0.84} metalness={0.05} />
            </mesh>
          </group>
        ))}

        {/* Subtle Gold Menuki Ornaments tucked beneath the silk wrap */}
        <mesh position={[0.046, -0.98, 0.018]} rotation={[0, 0.2, 0.15]}>
          <boxGeometry args={[0.012, 0.058, 0.014]} />
          <meshStandardMaterial color="#c8a86b" metalness={0.9} roughness={0.28} />
        </mesh>
        <mesh position={[-0.046, -1.36, -0.018]} rotation={[0, -0.2, -0.15]}>
          <boxGeometry args={[0.012, 0.058, 0.014]} />
          <meshStandardMaterial color="#c8a86b" metalness={0.9} roughness={0.28} />
        </mesh>

        {/* Kashira (Forged Iron Pommel Cap with Brass Accent) */}
        <mesh position={[0, -1.71, 0]} scale={[1.26, 1, 0.72]}>
          <cylinderGeometry args={[0.043, 0.039, 0.055, 24]} />
          <meshStandardMaterial color="#1b1817" metalness={0.85} roughness={0.36} />
        </mesh>
        <mesh position={[0, -1.74, 0]} scale={[1.2, 1, 0.68]}>
          <cylinderGeometry args={[0.034, 0.03, 0.014, 24]} />
          <meshStandardMaterial color="#c8a86b" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>

      {/* ═══════════════════════════════════════════════════════════════════
          SAYA (SCABBARD) PIVOTED AT THE EXACT SORI ARC CENTER
          Rotating this pivot glides the curved Saya tangentially off the curved
          blade with zero clipping — true Iaidō unsheathing geometry!
         ═══════════════════════════════════════════════════════════════════ */}
      <group ref={sayaPivotRef} position={[SORI_RADIUS, BLADE_START_Y, 0]}>
        <group ref={sayaDriftRef} position={[-SORI_RADIUS, -BLADE_START_Y, 0]}>
          {/* Curved Urushi Black Lacquer Scabbard */}
          <mesh geometry={sayaGeometry} castShadow>
            <meshPhysicalMaterial
              ref={sayaMatRef}
              color="#0c0b0b"
              roughness={0.14}
              metalness={0.16}
              clearcoat={1.0}
              clearcoatRoughness={0.08}
              opacity={1}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Dark Hollow Koiguchi (Scabbard Mouth Rim) flush against Seppa */}
          <mesh position={[0, BLADE_START_Y - 0.045, 0]} scale={[1.82, 1, 1]}>
            <cylinderGeometry args={[0.043, 0.043, 0.032, 24, 1, true]} />
            <meshStandardMaterial
              ref={koiguchiMatRef}
              color="#141110"
              roughness={0.35}
              metalness={0.25}
              opacity={1}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Crimson Woven Sageo Cord & Kurikata Knob */}
          <mesh position={[0.012, -0.02, 0]} scale={[1.82, 1, 1.05]}>
            <cylinderGeometry args={[0.044, 0.045, 0.19, 24]} />
            <meshStandardMaterial
              ref={sageoMatRef}
              color="#7d1917"
              roughness={0.78}
              metalness={0.06}
              opacity={1}
            />
          </mesh>

          {/* Aged Brass Kojiri Accent Band near Tip */}
          <mesh position={[0.33, 2.04, 0]} rotation={[0, 0, -0.25]} scale={[1.82, 1, 1]}>
            <cylinderGeometry args={[0.036, 0.036, 0.045, 20]} />
            <meshStandardMaterial
              ref={kojiriMatRef}
              color="#b59457"
              metalness={0.88}
              roughness={0.28}
              opacity={1}
            />
          </mesh>
        </group>
      </group>

      {/* Dynamic Blade Edge Glint Light (cool steel-blue shimmer) */}
      <pointLight
        ref={rimLightRef}
        position={[0.85, 0.65, 1.15]}
        color="#cde3ff"
        intensity={2.9}
        distance={5.8}
      />
    </group>
  )
}
