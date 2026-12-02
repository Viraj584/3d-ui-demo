export type RingElement = 'earth' | 'water' | 'fire' | 'wind' | 'void'
export type KatanaPart = 'kissaki' | 'hamon' | 'tsuba' | 'tsuka' | null
export type RouteId = 'home' | 'chronicle' | 'forge' | 'duels' | 'philosophy'

export interface ExperienceMutableState {
  /** Active sub-page route */
  route: RouteId
  /** Normalized scroll progress 0..1 */
  scroll: number
  /** Smoothed scroll velocity */
  velocity: number
  /** Active chapter index 0..4 */
  chapter: number
  /** Washi light-mode blend 0 (dark sumi ink) -> 1 (light washi paper) */
  lightMix: number
  /** Optional manual Iaidō unsheathe override 0..1 (used in Blade Forge studio) */
  manualDraw: number | null
  /** Pointer in NDC -1..1 */
  pointerX: number
  pointerY: number
  /** Pointer velocity magnitude */
  pointerSpeed: number
  /** Selected Five Rings element */
  ring: RingElement
  /** Inspected Katana part */
  katanaPart: KatanaPart
  /** Free Orbit inspection mode */
  freeOrbit: boolean
  /** Slash impulse 0..1 (decays per frame) */
  slashImpulse: number
  /** Last slash angle in radians */
  slashAngle: number
  /** Total slashes performed by the user */
  slashCount: number
  /** Cursor label hint */
  cursorLabel: string
  /** Cursor magnetic active state */
  cursorActive: boolean
}

export const experienceState: ExperienceMutableState = {
  route: 'home',
  scroll: 0,
  velocity: 0,
  chapter: 0,
  lightMix: 0,
  manualDraw: null,
  pointerX: 0,
  pointerY: 0,
  pointerSpeed: 0,
  ring: 'void',
  katanaPart: null,
  freeOrbit: false,
  slashImpulse: 0,
  slashAngle: -0.45,
  slashCount: 0,
  cursorLabel: '',
  cursorActive: false,
}

type Listener = () => void
const listeners = new Set<Listener>()

export function subscribeExperience(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function notifyExperience(): void {
  listeners.forEach((fn) => fn())
}

export function setRingElement(ring: RingElement): void {
  experienceState.ring = ring
  notifyExperience()
}

export function setKatanaPart(part: KatanaPart): void {
  experienceState.katanaPart = part
  notifyExperience()
}

export function setFreeOrbit(enabled: boolean): void {
  experienceState.freeOrbit = enabled
  notifyExperience()
}

export function triggerSlash(angle: number): void {
  experienceState.slashImpulse = 1
  experienceState.slashAngle = angle
  experienceState.slashCount += 1
  notifyExperience()
}

export function setRoute(route: RouteId): void {
  experienceState.route = route
  experienceState.katanaPart = null
  experienceState.freeOrbit = false
  if (route === 'forge') {
    experienceState.lightMix = 1
    experienceState.manualDraw = 0.72
  } else {
    experienceState.manualDraw = null
    if (route !== 'home') {
      experienceState.lightMix = 0
    }
  }
  notifyExperience()
}

export function setManualDraw(value: number | null): void {
  experienceState.manualDraw = value
  notifyExperience()
}

export function setCursorHint(label: string, active = false): void {
  experienceState.cursorLabel = label
  experienceState.cursorActive = active
}
