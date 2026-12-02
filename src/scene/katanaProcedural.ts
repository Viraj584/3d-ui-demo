import * as THREE from 'three'

/**
 * Shared circular Sori (curvature) parameters so the Blade and Saya
 * share the EXACT same mathematical arc — enabling 100% clip-free,
 * physically accurate iaidō unsheathing by rotating around the arc center.
 */
export const SORI_RADIUS = 10.5
export const BLADE_LENGTH = 2.48
export const BLADE_START_Y = -0.58 // Habaki base

/**
 * Compute world point & tangent frame on the circular sori arc at arc-length s (0..BLADE_LENGTH).
 * The arc starts at (0, BLADE_START_Y, 0) pointing straight +Y, curving toward +X (back/mune is -X, edge/ha is +X).
 */
export function sampleSoriArc(s: number) {
  const theta = s / SORI_RADIUS
  const x = SORI_RADIUS * (1 - Math.cos(theta))
  const y = BLADE_START_Y + SORI_RADIUS * Math.sin(theta)
  // Tangent along blade
  const tx = Math.sin(theta)
  const ty = Math.cos(theta)
  // Normal pointing toward cutting edge (+X at s=0)
  const nx = Math.cos(theta)
  const ny = -Math.sin(theta)
  return { x, y, tx, ty, nx, ny, theta }
}

/**
 * Build a genuine Japanese Shinogi-zukuri 6-facet katana blade BufferGeometry:
 * - Razor-sharp cutting edge (ha)
 * - Polished bevel (ji) rising to the light-catching shinogi ridge
 * - Upper flat (shinogi-ji) tapering to a peaked iori-mune spine
 * - Graceful distal taper & authentic curved kissaki point
 */
export function createShinogiBladeGeometry(segments = 84): THREE.BufferGeometry {
  // 8 vertices per cross-section ring (duplicated at sharp creases for crisp specular edges)
  // Profile in local (u = across width [-back..+edge], v = half-thickness in Z)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  const ringPoints = 7 // [muneTip, muneLeft, shinogiLeft, haEdge, shinogiRight, muneRight, muneTipClose]
  const stride = ringPoints

  for (let i = 0; i <= segments; i++) {
    const t = i / segments // 0 at habaki, 1 at kissaki tip
    const s = t * BLADE_LENGTH
    const arc = sampleSoriArc(s)

    // Authentic motohaba -> sakihaba distal taper + kissaki sweep in final 10%
    const kissakiStart = 0.89
    let width = THREE.MathUtils.lerp(0.092, 0.068, Math.min(t / kissakiStart, 1))
    let thickness = THREE.MathUtils.lerp(0.022, 0.013, Math.min(t / kissakiStart, 1))
    let edgeOffset = 0

    if (t > kissakiStart) {
      const kt = (t - kissakiStart) / (1 - kissakiStart)
      // Fukura (convex kissaki edge sweep toward the spine point)
      const sweep = Math.pow(kt, 1.85)
      width = width * (1 - sweep)
      thickness = thickness * (1 - Math.pow(kt, 1.35))
      // Pull edge toward mune (back) at the tip for authentic katana point
      edgeOffset = -0.032 * sweep
    }

    const halfW = width * 0.5
    const halfT = thickness * 0.5
    const muneX = -halfW + edgeOffset
    const shinogiX = -halfW * 0.28 + edgeOffset * 0.65
    const haX = halfW + edgeOffset

    // 7 cross-section points (u along normal, z along thickness)
    const profile: Array<[number, number, number]> = [
      [muneX - halfT * 0.25, 0, 0.0], // 0: peaked mune spine
      [muneX + halfT * 0.25, halfT * 0.78, 0.15], // 1: mune-kado left
      [shinogiX, halfT, 0.35], // 2: shinogi ridge left
      [haX, 0.0004, 0.5], // 3: razor cutting edge (ha)
      [shinogiX, -halfT, 0.65], // 4: shinogi ridge right
      [muneX + halfT * 0.25, -halfT * 0.78, 0.85], // 5: mune-kado right
      [muneX - halfT * 0.25, 0, 1.0], // 6: close mune spine
    ]

    for (let j = 0; j < ringPoints; j++) {
      const [u, z, vCoord] = profile[j]
      const px = arc.x + arc.nx * u
      const py = arc.y + arc.ny * u
      positions.push(px, py, z)
      uvs.push(t, vCoord)
    }
  }

  for (let i = 0; i < segments; i++) {
    const a0 = i * stride
    const b0 = (i + 1) * stride
    for (let j = 0; j < ringPoints - 1; j++) {
      const a = a0 + j
      const b = a0 + j + 1
      const c = b0 + j
      const d = b0 + j + 1
      indices.push(a, c, b)
      indices.push(b, c, d)
    }
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}

/**
 * Build a curved lacquered Saya (scabbard) following the EXACT same Sori arc,
 * with a slightly wider elliptical cross-section and a real hollow dark mouth (koiguchi)
 * so the blade emerges realistically from inside the scabbard.
 */
export function createCurvedSayaGeometry(segments = 64, radialSegments = 24): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  // Start flush against the Seppa/Tsuba (-0.052 -> y = -0.632) and extend generously past the Kissaki tip
  const startS = -0.052
  const sayaLength = BLADE_LENGTH + 0.24

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const s = startS + t * sayaLength
    const arc = sampleSoriArc(s)

    // Generous elliptical cross-section that completely encloses Habaki, blade, and Kissaki tip
    const rx = THREE.MathUtils.lerp(0.076, 0.064, t)
    const rz = THREE.MathUtils.lerp(0.042, 0.034, t)

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments
      const phi = u * Math.PI * 2
      const localX = Math.cos(phi) * rx
      const localZ = Math.sin(phi) * rz

      const px = arc.x + arc.nx * localX
      const py = arc.y + arc.ny * localX
      positions.push(px, py, localZ)
      uvs.push(t, u)
    }
  }

  // Outward-facing triangle winding: (dP/di) x (dP/dj) points strictly outward
  const stride = radialSegments + 1
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j
      const b = a + 1
      const c = (i + 1) * stride + j
      const d = c + 1
      indices.push(a, c, b)
      indices.push(b, c, d)
    }
  }

  // Close the tip (kojiri) end with outward-facing cap
  const tipCenterIdx = positions.length / 3
  const tipArc = sampleSoriArc(startS + sayaLength + 0.025)
  positions.push(tipArc.x, tipArc.y, 0)
  uvs.push(1, 0.5)
  const lastRingStart = segments * stride
  for (let j = 0; j < radialSegments; j++) {
    indices.push(lastRingStart + j, tipCenterIdx, lastRingStart + j + 1)
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}

/**
 * Fast deterministic 2D value noise + FBM for authentic organic folded Blue Damascus steel ripples.
 */
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return s - Math.floor(s)
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy)
  const b = hash2(ix + 1, iy)
  const c = hash2(ix, iy + 1)
  const d = hash2(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

function fbm2D(x: number, y: number): number {
  let v = 0
  let amp = 0.5
  let freq = 1.0
  for (let i = 0; i < 4; i++) {
    v += amp * valueNoise2D(x * freq, y * freq)
    freq *= 2.04
    amp *= 0.5
  }
  return v
}

/**
 * Procedural Heat-Blued & Acid-Etched Blue Damascus Steel Blade Textures:
 * - Color map: Deep Prussian-indigo etched valleys, burnished cobalt mid-folds,
 *   bright silver-steel nickel ridges, and a whetstone-polished razor cutting edge (ha)
 * - Roughness map: Satin acid-etched valleys vs. mirror-polished raised folds
 * - Bump map: Authentic micro-relief topographic etching of folded steel layers
 */
export function createTamahaganeTextures(): {
  colorMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  const w = 1024
  const h = 256

  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = w
  colorCanvas.height = h
  const cCtx = colorCanvas.getContext('2d')!
  const cImg = cCtx.createImageData(w, h)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = w
  roughCanvas.height = h
  const rCtx = roughCanvas.getContext('2d')!
  const rImg = rCtx.createImageData(w, h)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = w
  bumpCanvas.height = h
  const bCtx = bumpCanvas.getContext('2d')!
  const bImg = bCtx.createImageData(w, h)

  for (let y = 0; y < h; y++) {
    const v = y / h // 0.5 is razor cutting edge (ha); 0 & 1 are spine (mune)
    const distFromEdge = Math.abs(v - 0.5) * 2.0 // 0 at edge -> 1 at spine

    for (let x = 0; x < w; x++) {
      const u = x / w // 0 at habaki -> 1 at kissaki

      // Elongated domain-warped Damascus folding coordinates along blade length
      const nx = u * 16.0
      const ny = v * 9.0
      const warp1 = fbm2D(nx * 0.55, ny * 0.85)
      const warp2 = fbm2D(nx * 1.1 + warp1 * 2.6, ny * 1.4 - warp1 * 2.1)

      // Layered topographic contour bands (authentic folded Damascus steel pattern)
      const phase = (ny * 2.2 + warp1 * 5.8 + warp2 * 3.4 + Math.sin(nx * 0.8) * 0.9) * Math.PI * 2.0
      const rawWave = 0.5 + 0.5 * Math.sin(phase)
      // Sharpen into distinct alternating etched & raised alloy bands
      const band = Math.pow(rawWave, 0.85)
      const fineLayer = 0.5 + 0.5 * Math.sin(phase * 2.0 + warp2 * 4.0)
      const damascus = band * 0.78 + fineLayer * 0.22

      // Wavy Hamon & razor whetstone bevel near cutting edge (distFromEdge < 0.22)
      const hamonWave =
        0.13 +
        Math.sin(u * Math.PI * 20) * 0.028 +
        Math.sin(u * Math.PI * 47 + 1.4) * 0.014
      const edgePolish = 1.0 - THREE.MathUtils.smoothstep(distFromEdge, 0.02, hamonWave)
      const hamonRim =
        THREE.MathUtils.smoothstep(distFromEdge, hamonWave - 0.04, hamonWave) *
        (1.0 - THREE.MathUtils.smoothstep(distFromEdge, hamonWave, hamonWave + 0.06))

      // Color palette:
      // Valley (acid-etched blued carbon steel): deep midnight Prussian blue (#122238)
      // Mid-fold (cobalt steel): (#2b5282)
      // Ridge (nickel-alloy bright layer): (#b8d2ec)
      let r: number
      let g: number
      let b: number

      if (damascus < 0.48) {
        const k = damascus / 0.48
        r = THREE.MathUtils.lerp(18, 46, k)
        g = THREE.MathUtils.lerp(35, 86, k)
        b = THREE.MathUtils.lerp(62, 138, k)
      } else if (damascus < 0.82) {
        const k = (damascus - 0.48) / 0.34
        r = THREE.MathUtils.lerp(46, 132, k)
        g = THREE.MathUtils.lerp(86, 174, k)
        b = THREE.MathUtils.lerp(138, 218, k)
      } else {
        const k = (damascus - 0.82) / 0.18
        r = THREE.MathUtils.lerp(132, 218, k)
        g = THREE.MathUtils.lerp(174, 234, k)
        b = THREE.MathUtils.lerp(218, 248, k)
      }

      // Subtle crystalline ice-blue hamon halo
      r = THREE.MathUtils.lerp(r, 205, hamonRim * 0.42)
      g = THREE.MathUtils.lerp(g, 226, hamonRim * 0.42)
      b = THREE.MathUtils.lerp(b, 245, hamonRim * 0.42)

      // Whetstone-polished silver-blue razor edge slices cleanly through the Damascus pattern
      r = THREE.MathUtils.lerp(r, 224, edgePolish * 0.82)
      g = THREE.MathUtils.lerp(g, 236, edgePolish * 0.82)
      b = THREE.MathUtils.lerp(b, 248, edgePolish * 0.82)

      const idx = (y * w + x) * 4
      cImg.data[idx] = Math.round(r)
      cImg.data[idx + 1] = Math.round(g)
      cImg.data[idx + 2] = Math.round(b)
      cImg.data[idx + 3] = 255

      // Roughness: etched dark valleys are satin (~0.36), bright ridges & edge are mirror-smooth (~0.09)
      const roughVal = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(96, 22, damascus),
        24,
        edgePolish
      )
      rImg.data[idx] = roughVal
      rImg.data[idx + 1] = roughVal
      rImg.data[idx + 2] = roughVal
      rImg.data[idx + 3] = 255

      // Bump: recessed acid-etched valleys vs raised bright alloy layers
      const bumpVal = Math.round(THREE.MathUtils.lerp(damascus * 255, 220, edgePolish))
      bImg.data[idx] = bumpVal
      bImg.data[idx + 1] = bumpVal
      bImg.data[idx + 2] = bumpVal
      bImg.data[idx + 3] = 255
    }
  }

  cCtx.putImageData(cImg, 0, 0)
  rCtx.putImageData(rImg, 0, 0)
  bCtx.putImageData(bImg, 0, 0)

  const colorMap = new THREE.CanvasTexture(colorCanvas)
  colorMap.colorSpace = THREE.SRGBColorSpace
  colorMap.anisotropy = 8

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.anisotropy = 8

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.anisotropy = 8

  return { colorMap, roughnessMap, bumpMap }
}

/**
 * Procedural Samegawa (pebbled stingray skin) texture for the hilt core
 */
export function createSamegawaTexture(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#cfc5b2'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * size
    const y = Math.random() * size
    const r = 1.6 + Math.random() * 2.6
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = '#ece5d6'
    ctx.fill()
    ctx.strokeStyle = 'rgba(70, 62, 50, 0.35)'
    ctx.lineWidth = 0.8
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 5)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Procedural Authentic Tsuba (forged iron handguard with traditional Hitsu-ana cutouts)
 */
export function createTsubaGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  shape.absellipse(0, 0, 0.195, 0.165, 0, Math.PI * 2, false, 0)

  // Left hitsu-ana (kogai-hitsu) traditional curved kidney cutout
  const holeL = new THREE.Path()
  holeL.absellipse(-0.095, 0, 0.028, 0.072, 0, Math.PI * 2, true, 0)
  shape.holes.push(holeL)

  // Right hitsu-ana (kozuka-hitsu) cutout
  const holeR = new THREE.Path()
  holeR.absellipse(0.095, 0, 0.028, 0.072, 0, Math.PI * 2, true, 0)
  shape.holes.push(holeR)

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 3,
    curveSegments: 36,
  })
  geom.translate(0, 0, -0.011)
  geom.rotateX(Math.PI / 2)
  geom.computeVertexNormals()
  return geom
}
