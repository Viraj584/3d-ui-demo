import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import {
  experienceState,
  subscribeExperience,
} from '../state/experienceStore'
import { FIVE_RINGS, KATANA_ANATOMY } from '../data/story'
import { Katana3D } from './Katana3D'
import { ElementalAtmosphere3D } from './ElementalAtmosphere3D'
import {
  BambooGrove3D,
  FlowingSilkRibbons,
  InkParticles,
  SumiInkBackground,
  ToriiGate3D,
} from './WorldProps3D'

const targetCamPos = new THREE.Vector3(0, 0.15, 4.6)
const targetLookAt = new THREE.Vector3(0, 0, 0)
const currentLookAt = new THREE.Vector3(0, 0, 0)
const accentTmp = new THREE.Color()

function CameraAndMoodRig() {
  const { camera } = useThree()
  const accentLightRef = useRef<THREE.PointLight>(null)
  const keyLightRef = useRef<THREE.DirectionalLight>(null)

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const damp = 1 - Math.exp(-4.5 * delta)

    // Decay slash impulse smoothly
    if (experienceState.slashImpulse > 0.001) {
      experienceState.slashImpulse = Math.max(0, experienceState.slashImpulse - delta * 2.6)
    }

    // Update Five Rings accent light
    const ringInfo = FIVE_RINGS.find((r) => r.id === experienceState.ring) ?? FIVE_RINGS[4]
    if (accentLightRef.current) {
      accentTmp.set(ringInfo.lightColor)
      accentLightRef.current.color.lerp(accentTmp, damp)
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        3.2 + experienceState.slashImpulse * 6.0,
        damp
      )
    }

    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(
        keyLightRef.current.intensity,
        2.1 + experienceState.lightMix * 1.4,
        damp
      )
    }

    // Skip automated camera rig when user enables Free Orbit inspection mode
    if (experienceState.freeOrbit) return

    const s = experienceState.scroll
    const t = state.clock.elapsedTime

    // Check if user is inspecting a specific katana part
    const activePart = KATANA_ANATOMY.find((item) => item.id === experienceState.katanaPart)
    const route = experienceState.route

    if (activePart) {
      targetCamPos.set(...activePart.cameraPos)
      targetLookAt.set(...activePart.targetPos)
    } else if (route === 'forge') {
      targetCamPos.set(-0.25, 0.2, 3.85)
      targetLookAt.set(0.0, 0.1, 0)
    } else if (route === 'chronicle') {
      targetCamPos.set(-0.4, 0.25, 4.4)
      targetLookAt.set(0.35, 0.05, 0)
    } else if (route === 'duels') {
      targetCamPos.set(0.5, -0.25, 4.35)
      targetLookAt.set(0.05, 0.05, -0.3)
    } else if (route === 'philosophy') {
      targetCamPos.set(0.0, 0.22, 5.05)
      targetLookAt.set(0, 0.15, -1.1)
    } else if (s < 0.22) {
      // Ch 1: Prologue hero framing
      const k = s / 0.22
      targetCamPos.set(
        THREE.MathUtils.lerp(0.1, -0.8, k),
        THREE.MathUtils.lerp(0.15, 0.45, k),
        THREE.MathUtils.lerp(4.6, 4.15, k)
      )
      targetLookAt.set(0.1, 0.0, 0)
    } else if (s < 0.46) {
      // Ch 2: Bamboo stillness glide
      const k = (s - 0.22) / 0.24
      targetCamPos.set(
        THREE.MathUtils.lerp(-0.8, 1.1, k),
        THREE.MathUtils.lerp(0.45, 0.1, k),
        THREE.MathUtils.lerp(4.15, 4.5, k)
      )
      targetLookAt.set(0.2, 0.05, -0.3)
    } else if (s < 0.7) {
      // Ch 3: Washi Paper Forge — crisp gallery inspection framing
      const k = (s - 0.46) / 0.24
      targetCamPos.set(
        THREE.MathUtils.lerp(1.1, -0.35, k),
        THREE.MathUtils.lerp(0.1, 0.2, k),
        THREE.MathUtils.lerp(4.5, 3.75, k)
      )
      targetLookAt.set(0.05, 0.08, 0)
    } else if (s < 0.88) {
      // Ch 4: Ichijoji Duel — low dramatic dutch-feel angle
      const k = (s - 0.7) / 0.18
      targetCamPos.set(
        THREE.MathUtils.lerp(-0.35, 0.65, k),
        THREE.MathUtils.lerp(0.2, -0.35, k),
        THREE.MathUtils.lerp(3.75, 4.2, k)
      )
      targetLookAt.set(0, 0.1, -0.6)
    } else {
      // Ch 5: Epilogue — wide serene view framing Katana + Torii Gate
      const k = (s - 0.88) / 0.12
      targetCamPos.set(
        THREE.MathUtils.lerp(0.65, 0.0, k),
        THREE.MathUtils.lerp(-0.35, 0.2, k),
        THREE.MathUtils.lerp(4.2, 5.1, k)
      )
      targetLookAt.set(0, 0.15, -1.2)
    }

    // Pointer subtle parallax + slash micro-shake
    const shake = experienceState.slashImpulse * 0.16
    const shakeX = Math.sin(t * 68) * shake
    const shakeY = Math.cos(t * 74) * shake

    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      targetCamPos.x + experienceState.pointerX * 0.35 + shakeX,
      damp
    )
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      targetCamPos.y + experienceState.pointerY * 0.22 + shakeY,
      damp
    )
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamPos.z, damp)

    currentLookAt.lerp(targetLookAt, damp)
    camera.lookAt(currentLookAt)
  })

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        ref={keyLightRef}
        position={[4, 6, 5]}
        intensity={2.4}
        color="#fff6eb"
        castShadow
      />
      <directionalLight position={[-5, -2, 3]} intensity={1.05} color="#9ec5e8" />
      <pointLight ref={accentLightRef} position={[-3.2, 1.4, 2.2]} color="#B82925" intensity={3.2} distance={12} />
      {/* Procedural offline studio Environment (no external HDRI network fetch, crisp Blue Damascus reflections) */}
      <Environment resolution={256} environmentIntensity={0.85}>
        <Lightformer form="rect" intensity={2.4} color="#dbeafe" position={[0, 5, 4]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#fef3c7" position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#93c5fd" position={[6, -1, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 0, -6]} scale={6} />
      </Environment>
    </>
  )
}

export function SamuraiScene() {
  const [freeOrbit, setOrbitState] = useState(experienceState.freeOrbit)

  useEffect(() => {
    return subscribeExperience(() => {
      setOrbitState(experienceState.freeOrbit)
    })
  }, [])

  return (
    <div
      className={`fixed inset-0 z-0 ${freeOrbit ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!freeOrbit}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 4.6], fov: 40, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <SumiInkBackground />
        <CameraAndMoodRig />
        <FlowingSilkRibbons />
        <ElementalAtmosphere3D />
        <Katana3D />
        <BambooGrove3D />
        <ToriiGate3D />
        <InkParticles count={480} />
        {freeOrbit && (
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.07}
            minDistance={1.8}
            maxDistance={8.5}
          />
        )}
      </Canvas>
    </div>
  )
}
