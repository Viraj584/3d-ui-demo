import type { RingElement } from '../state/experienceStore'

/**
 * 2D Colored Manga / Sumi-e Woodblock Illustrations for:
 * 1. The Five Rings buttons & active banners (地 水 火 風 空)
 * 2. The Personal Hanko Seal Studio emblems (無双, 空, 静, 剣禅, 道)
 * 3. The 6 Duels Gallery manga panel headers
 *
 * Crafted with bold ink outlines, colored washes, halftone screentone patterns,
 * and manga speedlines inspired by Takehiko Inoue's Vagabond color plates.
 */

export function RingMangaArt({
  ring,
  className = 'w-full h-full',
}: {
  ring: RingElement
  className?: string
}) {
  const pid = `tone-${ring}`
  switch (ring) {
    case 'earth':
      return (
        <svg viewBox="0 0 120 80" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2B1A" />
              <stop offset="55%" stopColor="#8C6434" />
              <stop offset="100%" stopColor="#D6AE68" />
            </linearGradient>
            <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.9" fill="#0A0908" fillOpacity="0.22" />
            </pattern>
          </defs>
          <rect width="120" height="80" fill={`url(#${pid}-sky)`} />
          <rect width="120" height="80" fill={`url(#${pid})`} />
          <circle cx="92" cy="22" r="14" fill="#F2DFB6" opacity="0.88" />
          {/* Layered ink mountain crags */}
          <path d="M-4 80 L28 32 L54 54 L82 24 L124 80 Z" fill="#2A1F14" stroke="#0A0908" strokeWidth="2.5" />
          <path d="M-4 80 L18 52 L44 64 L76 40 L124 80 Z" fill="#14100C" stroke="#C8A86B" strokeWidth="1.2" />
          {/* Manga ink ridge hatches */}
          <path d="M28 32 L22 50 M82 24 L72 48 M82 24 L90 52" stroke="#C8A86B" strokeWidth="1" opacity="0.65" />
        </svg>
      )
    case 'water':
      return (
        <svg viewBox="0 0 120 80" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0E2233" />
              <stop offset="55%" stopColor="#1E4D6B" />
              <stop offset="100%" stopColor="#6BA9C7" />
            </linearGradient>
            <pattern id={pid} width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.85" fill="#F2ECE1" fillOpacity="0.14" />
            </pattern>
          </defs>
          <rect width="120" height="80" fill={`url(#${pid}-bg)`} />
          <rect width="120" height="80" fill={`url(#${pid})`} />
          {/* Dramatic manga curling wave */}
          <path
            d="M-5 66 Q24 20 56 34 Q42 42 48 52 Q72 22 108 42 Q94 52 125 60 L125 82 L-5 82 Z"
            fill="#112A3E"
            stroke="#E3F2FA"
            strokeWidth="2"
          />
          <path
            d="M0 74 Q32 46 66 64 Q92 48 122 70"
            fill="none"
            stroke="#8FD1EC"
            strokeWidth="1.8"
          />
          {/* Foam droplets */}
          <circle cx="52" cy="24" r="2.2" fill="#F2ECE1" />
          <circle cx="62" cy="19" r="1.4" fill="#F2ECE1" />
          <circle cx="96" cy="29" r="2" fill="#E3F2FA" />
        </svg>
      )
    case 'fire':
      return (
        <svg viewBox="0 0 120 80" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-bg`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#B82925" />
              <stop offset="55%" stopColor="#6E1614" />
              <stop offset="100%" stopColor="#160808" />
            </linearGradient>
          </defs>
          <rect width="120" height="80" fill={`url(#${pid}-bg)`} />
          {/* Manga jagged flame tongues */}
          <path
            d="M-2 82 L12 42 L26 60 L44 18 L58 52 L76 12 L92 48 L108 26 L124 82 Z"
            fill="#E04E2B"
            stroke="#0A0908"
            strokeWidth="2.4"
          />
          <path
            d="M8 82 L24 54 L44 36 L60 62 L78 30 L96 58 L114 82 Z"
            fill="#F5A63B"
            stroke="#0A0908"
            strokeWidth="1.5"
          />
          {/* Speedline sparks */}
          <path d="M18 14 L26 28 M98 10 L90 24 M60 8 L60 22" stroke="#F5DFB0" strokeWidth="1.4" />
        </svg>
      )
    case 'wind':
      return (
        <svg viewBox="0 0 120 80" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#142419" />
              <stop offset="60%" stopColor="#2D5238" />
              <stop offset="100%" stopColor="#7DA87B" />
            </linearGradient>
          </defs>
          <rect width="120" height="80" fill={`url(#${pid}-bg)`} />
          {/* Sweeping manga wind ribbons */}
          <path d="M-8 56 Q34 32 74 44 T128 24" fill="none" stroke="#DDF2D8" strokeWidth="2.2" opacity="0.85" />
          <path d="M-8 68 Q40 48 82 58 T128 42" fill="none" stroke="#9CC997" strokeWidth="1.5" opacity="0.7" />
          {/* Bamboo leaf silhouettes */}
          <path d="M30 28 Q42 18 52 24 Q40 32 30 28 Z" fill="#0D1710" stroke="#DDF2D8" strokeWidth="1" />
          <path d="M68 20 Q82 12 94 20 Q80 28 68 20 Z" fill="#0D1710" stroke="#DDF2D8" strokeWidth="1" />
          <path d="M84 56 Q98 48 108 56 Q94 64 84 56 Z" fill="#0D1710" stroke="#DDF2D8" strokeWidth="1" />
        </svg>
      )
    case 'void':
    default:
      return (
        <svg viewBox="0 0 120 80" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <radialGradient id={`${pid}-moon`} cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#3B3530" />
              <stop offset="65%" stopColor="#171412" />
              <stop offset="100%" stopColor="#080707" />
            </radialGradient>
            <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.8" fill="#F2ECE1" fillOpacity="0.12" />
            </pattern>
          </defs>
          <rect width="120" height="80" fill={`url(#${pid}-moon)`} />
          <rect width="120" height="80" fill={`url(#${pid})`} />
          {/* Hand-brushed Zen Ensō circle */}
          <path
            d="M60 14 A26 26 0 1 1 38 26"
            fill="none"
            stroke="#F2ECE1"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.9"
          />
          <circle cx="88" cy="22" r="4" fill="#B82925" />
        </svg>
      )
  }
}

export function HankoMangaEmblem({ kanji }: { kanji: string }) {
  switch (kanji) {
    case '無双':
      // Twin crossed katanas over vermilion sun
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full" aria-hidden>
          <rect width="140" height="90" fill="#1C0A09" />
          <circle cx="70" cy="45" r="28" fill="#B82925" opacity="0.32" />
          <path d="M22 76 L118 14" stroke="#F2ECE1" strokeWidth="3" strokeLinecap="round" />
          <path d="M118 76 L22 14" stroke="#C8A86B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14 45 L126 45" stroke="#B82925" strokeWidth="1" strokeDasharray="4 4" opacity="0.7" />
        </svg>
      )
    case '空':
      // Moonlit Ensō brush ring
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full" aria-hidden>
          <rect width="140" height="90" fill="#101218" />
          <circle cx="70" cy="45" r="24" fill="none" stroke="#E8DFD1" strokeWidth="4.5" strokeDasharray="132 24" />
          <circle cx="96" cy="24" r="5" fill="#B82925" />
        </svg>
      )
    case '静':
      // Bamboo stalks in indigo rain
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full" aria-hidden>
          <rect width="140" height="90" fill="#0F1B16" />
          <path d="M36 0 L32 90 M104 0 L108 90" stroke="#7FA87B" strokeWidth="4" opacity="0.5" />
          <path d="M18 12 L10 34 M58 8 L50 32 M86 16 L78 40 M122 10 L114 36" stroke="#C8E0C5" strokeWidth="1.2" opacity="0.5" />
        </svg>
      )
    case '剣禅':
      // Lotus silhouette & vertical blade flash
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full" aria-hidden>
          <rect width="140" height="90" fill="#1A1310" />
          <path d="M70 10 L70 80" stroke="#C8A86B" strokeWidth="2.5" />
          <path d="M40 66 Q70 30 100 66 Q70 56 40 66 Z" fill="#B82925" opacity="0.45" stroke="#F2ECE1" strokeWidth="1.2" />
        </svg>
      )
    case '道':
    default:
      // Mountain road & Torii silhouette
      return (
        <svg viewBox="0 0 140 90" className="w-full h-full" aria-hidden>
          <rect width="140" height="90" fill="#18120F" />
          <path d="M0 90 L46 46 L94 60 L140 34 L140 90 Z" fill="#2B1E18" />
          <path d="M44 28 L96 28 M52 38 L88 38 M56 28 L56 68 M84 28 L84 68" stroke="#B82925" strokeWidth="3" />
        </svg>
      )
  }
}

export function DuelMangaPanel({ id }: { id: string }) {
  const pid = `duel-tone-${id}`
  switch (id) {
    case 'yoshioka-seijuro':
      return (
        <svg viewBox="0 0 320 110" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3D1010" />
              <stop offset="55%" stopColor="#9E2520" />
              <stop offset="100%" stopColor="#1A0A09" />
            </linearGradient>
            <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.9" fill="#0A0908" fillOpacity="0.25" />
            </pattern>
          </defs>
          <rect width="320" height="110" fill={`url(#${pid}-g)`} />
          <rect width="320" height="110" fill={`url(#${pid})`} />
          <circle cx="245" cy="52" r="36" fill="#F2D49B" opacity="0.82" />
          {/* Dojo roofline silhouette */}
          <path d="M0 110 L0 74 L95 56 L140 72 L320 72 L320 110 Z" fill="#0B0908" />
          {/* Razor manga slash streak */}
          <path d="M18 92 L302 18" stroke="#F2ECE1" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 92 L302 18" stroke="#B82925" strokeWidth="1.5" />
        </svg>
      )
    case 'hozoin-inshun':
      return (
        <svg viewBox="0 0 320 110" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#13261C" />
              <stop offset="60%" stopColor="#3B6E4C" />
              <stop offset="100%" stopColor="#D4C79A" />
            </linearGradient>
          </defs>
          <rect width="320" height="110" fill={`url(#${pid}-g)`} />
          {/* Crescent Jumonji-Yari spear silhouette */}
          <path d="M35 96 L260 24" stroke="#0A0908" strokeWidth="5" />
          <path d="M214 14 Q236 32 216 54" fill="none" stroke="#F2ECE1" strokeWidth="3.2" />
          <path d="M260 24 L286 15" stroke="#F2ECE1" strokeWidth="4" strokeLinecap="round" />
          {/* Speedlines */}
          <path d="M10 30 L120 14 M20 55 L150 38" stroke="#F2ECE1" strokeWidth="1.2" opacity="0.55" />
        </svg>
      )
    case 'shishido-baiken':
      return (
        <svg viewBox="0 0 320 110" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#261B12" />
              <stop offset="60%" stopColor="#7C5932" />
              <stop offset="100%" stopColor="#14100C" />
            </linearGradient>
          </defs>
          <rect width="320" height="110" fill={`url(#${pid}-g)`} />
          {/* Whirling kusarigama chain arc */}
          <path
            d="M25 88 Q120 10 215 62 T305 28"
            fill="none"
            stroke="#E8D2A6"
            strokeWidth="3"
            strokeDasharray="8 5"
          />
          <circle cx="298" cy="30" r="9" fill="#0A0908" stroke="#C8A86B" strokeWidth="2.5" />
          {/* Twin crossed blades */}
          <path d="M74 96 L142 26 M142 96 L74 26" stroke="#F2ECE1" strokeWidth="3" />
        </svg>
      )
    case 'ichijoji-seventy':
      return (
        <svg viewBox="0 0 320 110" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#180808" />
              <stop offset="55%" stopColor="#8F1D1A" />
              <stop offset="100%" stopColor="#2B0B0A" />
            </linearGradient>
          </defs>
          <rect width="320" height="110" fill={`url(#${pid}-g)`} />
          {/* Converging blade speedlines */}
          <path
            d="M0 15 L155 55 M0 95 L155 55 M320 12 L165 55 M320 96 L165 55 M160 0 L160 44"
            stroke="#F2ECE1"
            strokeWidth="1.4"
            opacity="0.7"
          />
          {/* Solitary Pine silhouette */}
          <path d="M160 110 L160 36 M132 54 L188 46 M140 40 L182 34" stroke="#0A0908" strokeWidth="5" />
          <circle cx="160" cy="55" r="14" fill="#B82925" stroke="#F2ECE1" strokeWidth="1.5" />
        </svg>
      )
    case 'sasaki-kojiro':
      return (
        <svg viewBox="0 0 320 110" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#122B42" />
              <stop offset="55%" stopColor="#2E668C" />
              <stop offset="100%" stopColor="#E6B97A" />
            </linearGradient>
          </defs>
          <rect width="320" height="110" fill={`url(#${pid}-g)`} />
          <circle cx="258" cy="36" r="24" fill="#F7E3BE" opacity="0.9" />
          {/* Ocean wave + Swallow silhouette */}
          <path d="M0 86 Q60 58 124 80 T250 74 T320 84 L320 110 L0 110 Z" fill="#0B1926" stroke="#A6D4EB" strokeWidth="1.5" />
          <path d="M98 44 Q118 28 136 42 Q122 38 118 46 Q112 38 98 44 Z" fill="#0A0908" />
          <path d="M24 22 Q160 66 296 30" fill="none" stroke="#F2ECE1" strokeWidth="2.2" opacity="0.8" />
        </svg>
      )
    case 'farming-arc':
    default:
      return (
        <svg viewBox="0 0 320 110" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id={`${pid}-g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2A19" />
              <stop offset="60%" stopColor="#B88944" />
              <stop offset="100%" stopColor="#E8C988" />
            </linearGradient>
          </defs>
          <rect width="320" height="110" fill={`url(#${pid}-g)`} />
          <circle cx="80" cy="38" r="24" fill="#FFF2D1" opacity="0.85" />
          <path d="M0 110 L0 72 Q90 54 180 74 T320 64 L320 110 Z" fill="#241B12" stroke="#0A0908" strokeWidth="2" />
          <path d="M40 110 L46 76 M76 110 L82 72 M112 110 L118 76 M220 110 L226 70 M256 110 L262 68" stroke="#E8C988" strokeWidth="1.8" />
        </svg>
      )
  }
}
