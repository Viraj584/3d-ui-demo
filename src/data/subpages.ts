import type { RingElement, RouteId } from '../state/experienceStore'

export interface NavRoute {
  id: RouteId
  path: string
  numeral: string
  label: string
  kanji: string
  tagline: string
}

export const NAV_ROUTES: NavRoute[] = [
  {
    id: 'home',
    path: '#/',
    numeral: '01',
    label: 'HOME',
    kanji: '序章',
    tagline: 'Five-chapter interactive 3D scroll narrative',
  },
  {
    id: 'chronicle',
    path: '#/chronicle',
    numeral: '02',
    label: 'CHRONICLE',
    kanji: '年代記',
    tagline: '1600–1645 · Musashi’s solitary path across Japan',
  },
  {
    id: 'forge',
    path: '#/forge',
    numeral: '03',
    label: 'BLADE FORGE',
    kanji: '玉鋼鍛錬',
    tagline: '3D Blue Damascus Katana studio & live Iaidō draw',
  },
  {
    id: 'duels',
    path: '#/duels',
    numeral: '04',
    label: 'DUELS',
    kanji: '勝負録',
    tagline: 'Curated Vagabond duel dossiers & tactical breakdowns',
  },
  {
    id: 'philosophy',
    path: '#/philosophy',
    numeral: '05',
    label: 'PHILOSOPHY',
    kanji: '五輪書',
    tagline: 'The Five Rings, Dokkōdō precepts & Hanko Seal studio',
  },
]

export interface ChronicleEntry {
  id: string
  year: string
  era: string
  kanji: string
  title: string
  location: string
  coords: string
  ring: RingElement
  summary: string
  insight: string
  weapon: string
}

export const CHRONICLE_ENTRIES: ChronicleEntry[] = [
  {
    id: 'sekigahara',
    year: '1600',
    era: 'KEICHŌ 5',
    kanji: '関ヶ原',
    title: 'Aftermath of Sekigahara',
    location: 'Mino Province',
    coords: '35.3672° N, 136.4694° E',
    ring: 'fire',
    summary:
      'Seventeen-year-old Shinmen Takezō survives the decisive battle on the losing Western side. Hunted as a fugitive in the rain-soaked mountains, raw survival instinct ignites his obsession with strength.',
    insight: 'Fury is loud and brittle; true power begins only when fear is outlived.',
    weapon: 'Bokken & Scavenged Uchigatana',
  },
  {
    id: 'hozoin',
    year: '1603',
    era: 'KEICHŌ 8',
    kanji: '宝蔵院',
    title: 'The Spear of Hōzōin',
    location: 'Nara Temple Grounds',
    coords: '34.6851° N, 135.8048° E',
    ring: 'wind',
    summary:
      'Facing the prodigy Inshun and the crescent-bladed jumonji-yari, Musashi confronts his own terror for the first time—fleeing, training in silence, and returning with an unclouded mind.',
    insight: 'Fear is not the enemy; clinging to life while holding a sword is.',
    weapon: 'Twin Wooden Blades (Niten Early Form)',
  },
  {
    id: 'ichijoji',
    year: '1604',
    era: 'KEICHŌ 9',
    kanji: '一乗寺',
    title: 'The Solitary Pine at Ichijōji',
    location: 'Northeast Kyoto',
    coords: '35.0439° N, 135.7924° E',
    ring: 'fire',
    summary:
      'Surrounded by seventy disciples of the Yoshioka school in winter dusk, Musashi abandons rigid technique and moves like water through steel—surviving wounded, forever changed by the hollowness of slaughter.',
    insight: 'Victory over seventy men leaves only silence—and a deeper question.',
    weapon: 'Blue Damascus Katana & Wakizashi',
  },
  {
    id: 'ganryujima',
    year: '1612',
    era: 'KEICHŌ 17',
    kanji: '巌流島',
    title: 'Dawn on Ganryūjima',
    location: 'Kanmon Straits',
    coords: '33.9333° N, 130.9797° E',
    ring: 'water',
    summary:
      'Across the tidal flats against Sasaki Kojirō’s legendary Drying Pole nodachi, Musashi arrives with the sun at his back and a hand-carved wooden oar—meeting pure genius with pure stillness.',
    insight: 'When the blade ceases to be a tool of ego, even wood cuts like steel.',
    weapon: 'Carved Oar Bokken (4.2 Shaku)',
  },
  {
    id: 'reigando',
    year: '1643',
    era: 'KAN’EI 20',
    kanji: '霊巌洞',
    title: 'Reigandō Cave · Go Rin No Sho',
    location: 'Kumamoto',
    coords: '32.8189° N, 130.6381° E',
    ring: 'void',
    summary:
      'Retiring to a stone cave in the western hills, the undefeated swordsman distills a lifetime of ink, soil, and steel into five scrolls—The Book of Five Rings—and the twenty-one precepts of Dokkōdō.',
    insight: 'Do nothing which is of no use. Perceive that which cannot be seen.',
    weapon: 'Sumi Brush & Washi Scroll',
  },
]

export type DuelCategory = 'all' | 'steel' | 'stillness' | 'duel' | 'void'

export interface DuelCaseStudy {
  id: string
  numeral: string
  kanji: string
  title: string
  opponent: string
  year: string
  category: Exclude<DuelCategory, 'all'>
  ring: RingElement
  stance: string
  summary: string
  tactics: string[]
  quote: string
}

export const DUEL_STUDIES: DuelCaseStudy[] = [
  {
    id: 'yoshioka-seijuro',
    numeral: '01',
    kanji: '清十郎',
    title: 'HEIR OF THE YOSHIOKA',
    opponent: 'Yoshioka Seijūrō',
    year: '1604 · KYOTO',
    category: 'steel',
    ring: 'fire',
    stance: 'Single-Stroke Draw',
    summary:
      'A clash between Kyoto’s most prestigious swordsmanship dynasty and a nameless mountain wanderer. Decided in a single breath of timing.',
    tactics: [
      'Broke rhythm before Seijūrō could establish classical ma-ai distance',
      'Absorbed the initial feint without shifting center of gravity',
      'Countered inside the arc of the downward cut',
    ],
    quote: 'Speed without clarity is merely haste.',
  },
  {
    id: 'hozoin-inshun',
    numeral: '02',
    kanji: '胤舜',
    title: 'SPEAR OF THE UNCLOUDED MIND',
    opponent: 'Hōzōin Inshun',
    year: '1603 · NARA',
    category: 'stillness',
    ring: 'wind',
    stance: 'Mushin (No-Mind)',
    summary:
      'Inshun’s cross-spear controlled every millimeter of space until Musashi ceased trying to win and simply entered the void between thrusts.',
    tactics: [
      'Abandoned defensive parrying against superior spear reach',
      'Stepped diagonally inside the crescent cross-guard',
      'Matched Inshun’s calm rather than escalating aggression',
    ],
    quote: 'When the mind stops clinging, the spear loses its target.',
  },
  {
    id: 'shishido-baiken',
    numeral: '03',
    kanji: '鎖鎌',
    title: 'IRON CHAIN & SICKLE',
    opponent: 'Shishido Baiken',
    year: '1607 · IGA',
    category: 'duel',
    ring: 'earth',
    stance: 'Niten Ichi-ryū (Two Heavens)',
    summary:
      'Against the unpredictable whirling kusarigama chain, a single blade proved insufficient—forcing the birth of Musashi’s two-sword philosophy.',
    tactics: [
      'Controlled the weighted chain arc with the left wakizashi',
      'Closed distance the instant momentum peaked on the backswing',
      'Demonstrated why carrying two swords demands using both',
    ],
    quote: 'To die with a weapon still sheathed is to betray the way.',
  },
  {
    id: 'ichijoji-seventy',
    numeral: '04',
    kanji: '七十人',
    title: 'THE SEVENTY AT ICHIJŌJI',
    opponent: 'Yoshioka School',
    year: '1604 · KYOTO',
    category: 'duel',
    ring: 'fire',
    stance: 'Continuous Footwork Spiral',
    summary:
      'Outnumbered seventy to one in a rice-field thicket, Musashi turned terrain, darkness, and narrow lines of approach into a single-file gauntlet.',
    tactics: [
      'Positioned along narrow muddy embankments to prevent encirclement',
      'Never allowed two blades to cross his centerline simultaneously',
      'Converted every cut into forward locomotion toward the perimeter',
    ],
    quote: 'Do not look at one sword; hold the entire horizon in your gaze.',
  },
  {
    id: 'sasaki-kojiro',
    numeral: '05',
    kanji: '小次郎',
    title: 'THE SWALLOW COUNTER',
    opponent: 'Sasaki Kojirō',
    year: '1612 · GANRYŪJIMA',
    category: 'steel',
    ring: 'water',
    stance: 'Tidal Stillness',
    summary:
      'Kojirō’s Tsubame-Gaeshi was pure artistic perfection. On the windswept shore, two lifetimes of devotion converged into one silent exchange.',
    tactics: [
      'Neutralized the extra reach of the Monohoshizao nodachi with custom length',
      'Used the low morning sun over the strait as natural concealment',
      'Struck in the fractional pause between the swallow’s downward and upward arcs',
    ],
    quote: 'He who hears the sea needs no words to speak with steel.',
  },
  {
    id: 'farming-arc',
    numeral: '06',
    kanji: '耕作',
    title: 'THE UNYIELDING SOIL',
    opponent: 'Drought & Ego',
    year: '1608 · HŌTEN',
    category: 'void',
    ring: 'earth',
    stance: 'Empty Hands',
    summary:
      'In a starving village where no sword can make rice grow, Musashi discovers that conquering the earth requires humility, patience, and surrender.',
    tactics: [
      'Traded the katana for a wooden hoe in cracked clay',
      'Learned to read water flow, wind, and seasons instead of bloodlust',
      'Realized strength exists to nurture life, not merely sever it',
    ],
    quote: 'The soil does not care how many men you have defeated.',
  },
]

export const DOKKODO_PRECEPTS: Array<{ num: string; jp: string; en: string }> = [
  { num: '01', jp: '世々の道を背く事なし', en: 'Accept everything just the way it is.' },
  { num: '04', jp: '身は浅く思ひ世を深く思ふ', en: 'Think lightly of yourself and deeply of the world.' },
  { num: '08', jp: '何れの道にも別れを悲しまず', en: 'Never let yourself be saddened by a separation.' },
  { num: '12', jp: '一生の間欲心なし', en: 'Be detached from desire your whole life long.' },
  { num: '16', jp: '兵法の道は離れず', en: 'Never stray from the Way.' },
  { num: '21', jp: '常に兵法の道を離れず', en: 'Do not fear death; polish the twofold spirit of ink and steel.' },
]
