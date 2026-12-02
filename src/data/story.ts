import type { KatanaPart, RingElement } from '../state/experienceStore'

export interface ChapterMeta {
  index: number
  numeral: string
  id: string
  kanji: string
  title: string
  subtitle: string
  location: string
  year: string
  quote: string
  body: string
  theme: 'dark' | 'light'
}

export const CHAPTERS: ChapterMeta[] = [
  {
    index: 0,
    numeral: '01',
    id: 'chapter-prologue',
    kanji: '新免武蔵',
    title: 'THE WILD BEAST',
    subtitle: 'Prologue · Sekigahara to Miyamoto',
    location: '35.3672° N, 136.4694° E',
    year: '1600 CE',
    quote: 'All truly strong people are kind.',
    body: 'Born Shinmen Takezō, cast out into the mountain mist with only iron and fury. Before the sword becomes a mirror of the heavens, it is merely weight in trembling hands.',
    theme: 'dark',
  },
  {
    index: 1,
    numeral: '02',
    id: 'chapter-bamboo',
    kanji: '竹林の静寂',
    title: 'STILLNESS IN MOTION',
    subtitle: 'Go Rin No Sho · The Five Rings',
    location: '35.0116° N, 135.6761° E',
    year: '1602 CE',
    quote: 'Perceive that which cannot be seen with the eye.',
    body: 'Beneath the swaying bamboo canopy, brute strength dissolves. Five elements govern the blade: the grounded stance of Earth, the adaptability of Water, the ferocity of Fire, the rhythm of Wind, and the boundless clarity of Void.',
    theme: 'dark',
  },
  {
    index: 2,
    numeral: '03',
    id: 'chapter-forge',
    kanji: '玉鋼・鍛錬',
    title: 'THE FORGE OF STEEL',
    subtitle: 'Tamahagane · Anatomy of the Blade',
    location: '34.6551° N, 133.9195° E',
    year: '1604 CE',
    quote: 'Folded a thousand times until impurity surrenders to light.',
    body: 'On raw washi paper, ink reveals what darkness conceals. Inspect the curved geometry of the katana—every millimeter forged to balance lethal speed with meditative poise.',
    theme: 'light',
  },
  {
    index: 3,
    numeral: '04',
    id: 'chapter-duel',
    kanji: '一乗寺下り松',
    title: 'SEVENTY BLADES',
    subtitle: 'Ichijōji · The Yoshioka Spiral',
    location: '35.0439° N, 135.7924° E',
    year: '1604 CE',
    quote: 'Do not look at the sword. Look at the whole sky.',
    body: 'Alone beneath the solitary pine at Ichijōji, seventy swords converge in freezing rain. Drag or click across the canvas to cleave through the ink—feel the recoil of steel in real time.',
    theme: 'dark',
  },
  {
    index: 4,
    numeral: '05',
    id: 'chapter-void',
    kanji: '天下無双',
    title: 'INVINCIBLE UNDER HEAVEN',
    subtitle: 'Epilogue · Just a Word',
    location: '33.9333° N, 130.9797° E',
    year: '1612 CE',
    quote: 'Preoccupied with a single leaf, you will not see the tree.',
    body: '“Invincible” is merely a heat haze on the horizon. In the final stillness before the Torii gate, the blade returns to its scabbard, and the wanderer becomes the wind itself.',
    theme: 'dark',
  },
]

export interface RingInfo {
  id: RingElement
  kanji: string
  name: string
  jp: string
  axiom: string
  accent: string
  lightColor: string
  turbulence: number
}

export const FIVE_RINGS: RingInfo[] = [
  {
    id: 'earth',
    kanji: '地',
    name: 'Earth',
    jp: 'Chi no Maki',
    axiom: 'Know the smallest things and the biggest things, the shallowest things and the deepest things.',
    accent: '#C8A86B',
    lightColor: '#d9b574',
    turbulence: 0.35,
  },
  {
    id: 'water',
    kanji: '水',
    name: 'Water',
    jp: 'Sui no Maki',
    axiom: 'With water as the basis, the spirit becomes like water—fluid, formless, adapting to any vessel.',
    accent: '#7BA3B8',
    lightColor: '#88c0d0',
    turbulence: 0.65,
  },
  {
    id: 'fire',
    kanji: '火',
    name: 'Fire',
    jp: 'Ka no Maki',
    axiom: 'In the heat of battle, seize the initiative before the opponent’s intention even takes form.',
    accent: '#B82925',
    lightColor: '#e0433e',
    turbulence: 1.25,
  },
  {
    id: 'wind',
    kanji: '風',
    name: 'Wind',
    jp: 'Fū no Maki',
    axiom: 'To know yourself, first understand the rhythms and traditions of every rival school.',
    accent: '#9CB898',
    lightColor: '#a8cca4',
    turbulence: 0.9,
  },
  {
    id: 'void',
    kanji: '空',
    name: 'Void',
    jp: 'Kū no Maki',
    axiom: 'Where there is nothing, there is everything. Polish the twofold spirit of heart and mind until the clouds clear.',
    accent: '#E8DFD1',
    lightColor: '#f2ece1',
    turbulence: 0.5,
  },
]

export interface KatanaAnatomyItem {
  id: Exclude<KatanaPart, null>
  kanji: string
  name: string
  metric: string
  description: string
  cameraPos: [number, number, number]
  targetPos: [number, number, number]
}

export const KATANA_ANATOMY: KatanaAnatomyItem[] = [
  {
    id: 'kissaki',
    kanji: '切先',
    name: 'Kissaki (Blade Point)',
    metric: 'CURVATURE 1.8 CM SORI',
    description:
      'The razor-honed tip where the shinogi ridge converges. Balanced for instantaneous thrusting cuts without sacrificing structural mass.',
    cameraPos: [1.55, 1.35, 2.35],
    targetPos: [0.35, 1.25, 0],
  },
  {
    id: 'hamon',
    kanji: '刃文',
    name: 'Hamon (Temper Line)',
    metric: 'CLAY-QUENCHED 800°C',
    description:
      'Born from differential clay quenching: a glass-hard martensite edge welded seamlessly to a resilient, shock-absorbing pearlite spine.',
    cameraPos: [-1.4, 0.35, 2.2],
    targetPos: [0.05, 0.3, 0],
  },
  {
    id: 'tsuba',
    kanji: '鍔',
    name: 'Tsuba (Handguard)',
    metric: 'FORGED IRON · BRASS INLAY',
    description:
      'The counterweight between steel and grip. Keeps the center of gravity hovering inches ahead of the wrist for effortless circular parries.',
    cameraPos: [1.15, 0.25, 1.85],
    targetPos: [0, -0.66, 0],
  },
  {
    id: 'tsuka',
    kanji: '柄糸',
    name: 'Tsuka (Diamond-Wrapped Hilt)',
    metric: 'SILK ITO OVER SAMEGAWA',
    description:
      'Braided silk cord bound tightly over ray-skin grip, locking both hands into unified leverage when the blade meets bone or iron.',
    cameraPos: [-1.35, -1.25, 2.3],
    targetPos: [0, -1.25, 0],
  },
]
