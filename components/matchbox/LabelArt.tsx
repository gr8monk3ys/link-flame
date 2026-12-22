import type { SVGProps } from "react"

/**
 * The pictures on the matchbox labels.
 *
 * Every one is drawn the way a two-ink label is printed: flat shapes, no
 * outlines thinner than a cut line, and only two inks over the paper. The
 * inks come from the panel the art sits on (`--art-1`, `--art-2` and
 * `--background` in styles/globals.css), so the same drawing prints red on
 * white, white on teal or ink on yellow without a second version.
 */
const ONE = "hsl(var(--art-1))"
const TWO = "hsl(var(--art-2))"
const PAPER = "hsl(var(--background))"

/** One match, head up, standing on (x, 88). */
function Match({ x, h = 62, lean = 0 }: { x: number; h?: number; lean?: number }) {
  return (
    <g transform={`rotate(${lean} ${x} 88)`}>
      <rect x={x - 2.5} y={88 - h} width="5" height={h} fill={ONE} />
      <ellipse cx={x} cy={88 - h} rx="5.6" ry="8" fill={TWO} />
    </g>
  )
}

const FLAME = "M0 0C-11 -4 -13 -16 -7 -25C-5 -20 -3 -19 -1 -20C-3 -29 1 -37 7 -42C6 -33 14 -27 14 -14C14 -5 8 0 0 0Z"

const DRAWINGS = {
  /** A struck match. */
  match: (
    <>
      <rect x="77.5" y="42" width="5" height="50" fill={ONE} />
      <path d={FLAME} transform="translate(80 50) scale(1.05)" fill={TWO} />
      <path d={FLAME} transform="translate(80 47) scale(0.48)" fill={PAPER} />
    </>
  ),
  /** Four matches and one across them: a count of five. */
  tally: (
    <>
      <Match x={50} />
      <Match x={68} />
      <Match x={86} />
      <Match x={104} />
      <g transform="rotate(62 77 58)">
        <rect x="74.5" y="14" width="5" height="88" fill={ONE} />
        <ellipse cx="77" cy="14" rx="5.6" ry="8" fill={TWO} />
      </g>
    </>
  ),
  /** A pan over a flame. */
  kitchen: (
    <>
      <rect x="112" y="37" width="34" height="7" rx="3.5" fill={ONE} />
      <path d="M44 36H114V48C114 60 104 66 92 66H66C54 66 44 60 44 48Z" fill={ONE} />
      <path d="M40 30H118V37H40Z" fill={ONE} />
      <path d="M52 23C52 15 64 12 79 12S106 15 106 23V26H52Z" fill={TWO} />
      <circle cx="79" cy="9" r="4.5" fill={ONE} />
      <path d={FLAME} transform="translate(64 92) scale(0.5)" fill={TWO} />
      <path d={FLAME} transform="translate(79 92) scale(0.58)" fill={TWO} />
      <path d={FLAME} transform="translate(94 92) scale(0.5)" fill={TWO} />
    </>
  ),
  /** A toothbrush in a cup. */
  bathroom: (
    <>
      <g transform="rotate(20 84 50)">
        <rect x="81" y="6" width="7" height="70" rx="3.5" fill={ONE} />
        <rect x="88" y="8" width="10" height="24" rx="1.5" fill={TWO} />
      </g>
      <g transform="rotate(-16 74 50)">
        <rect x="70" y="14" width="7" height="60" rx="3.5" fill={TWO} />
        <rect x="60" y="16" width="10" height="22" rx="1.5" fill={ONE} />
      </g>
      <path d="M56 48H104L99 92H61Z" fill={ONE} />
      <path d="M58.4 62H101.6L100.4 72H59.6Z" fill={PAPER} />
    </>
  ),
  /** Three matches fanned out. */
  set: (
    <>
      <Match x={80} h={66} lean={-26} />
      <Match x={80} h={66} lean={26} />
      <Match x={80} h={72} />
      <path d="M62 78H98V92H62Z" fill={TWO} />
      <rect x="62" y="83" width="36" height="3" fill={PAPER} />
    </>
  ),
  /** A bowl with a cloth cover tied over it. */
  food: (
    <>
      <path d="M40 48H120C120 72 104 88 80 88S40 72 40 48Z" fill={ONE} />
      <path d="M34 40C46 22 62 18 80 18S114 22 126 40L120 52L110 44L100 53L90 45L80 54L70 45L60 53L50 44L40 52Z" fill={TWO} />
      <circle cx="80" cy="17" r="6" fill={ONE} />
      <circle cx="58" cy="35" r="3" fill={PAPER} />
      <circle cx="80" cy="37" r="3" fill={PAPER} />
      <circle cx="102" cy="35" r="3" fill={PAPER} />
    </>
  ),
  /** A string bag of oranges. */
  produce: (
    <>
      <path d="M60 40C60 8 100 8 100 40H94C94 18 66 18 66 40Z" fill={ONE} />
      <path d="M46 38H114C120 66 106 92 80 92S40 66 46 38Z" fill={ONE} />
      <circle cx="64" cy="54" r="10" fill={TWO} />
      <circle cx="87" cy="52" r="10" fill={TWO} />
      <circle cx="104" cy="62" r="7" fill={PAPER} />
      <circle cx="75" cy="74" r="10" fill={TWO} />
      <circle cx="96" cy="77" r="7" fill={PAPER} />
      <circle cx="55" cy="72" r="6" fill={PAPER} />
    </>
  ),
  /** Two cloths pegged on a line. */
  cloth: (
    <>
      <rect x="20" y="24" width="120" height="4" fill={ONE} />
      <path d="M36 28H78V80L71 74L64 80L57 74L50 80L43 74L36 80Z" fill={ONE} />
      <path d="M84 28H126V72L119 66L112 72L105 66L98 72L91 66L84 72Z" fill={TWO} />
      <path d="M36 44H78V50H36ZM36 56H78V59H36Z" fill={PAPER} />
      <path d="M96 28H102V71H96ZM108 28H111V70H108Z" fill={PAPER} />
      <path d="M42 16H48V34H42ZM66 16H72V34H66ZM90 16H96V34H90ZM114 16H120V34H114Z" fill={TWO} />
      <path d="M90 16H96V34H90ZM114 16H120V34H114Z" fill={ONE} />
    </>
  ),
  /** A coffee cup and its steam. */
  coffee: (
    <>
      <path d="M62 34C54 26 70 20 62 10H68C76 20 60 26 68 34ZM82 34C74 26 90 20 82 10H88C96 20 80 26 88 34Z" fill={TWO} />
      <path d="M106 46H118C132 46 130 70 108 70V63C120 63 120 53 112 53H106Z" fill={ONE} />
      <path d="M44 40H108V60C108 74 98 82 84 82H68C54 82 44 74 44 60Z" fill={ONE} />
      <path d="M38 86H114V92H38Z" fill={TWO} />
      <path d="M52 48H58V62C58 66 60 70 63 73C56 71 52 67 52 60Z" fill={PAPER} />
    </>
  ),
  /** A spray bottle. */
  cleaning: (
    <>
      <path d="M66 14H100L106 24H94V34H72V24H66Z" fill={ONE} />
      <path d="M66 24H72V36L64 40Z" fill={ONE} />
      <path d="M72 38H94C94 48 104 50 104 62V92H62V62C62 50 72 48 72 38Z" fill={ONE} />
      <path d="M62 66H104V82H62Z" fill={TWO} />
      <path d={FLAME} transform="translate(83 81) scale(0.3)" fill={PAPER} />
      <circle cx="54" cy="16" r="3" fill={TWO} />
      <circle cx="44" cy="11" r="3" fill={TWO} />
      <circle cx="44" cy="22" r="3" fill={TWO} />
      <circle cx="33" cy="16" r="3" fill={TWO} />
    </>
  ),
  /** A fork, a tin and a spoon. */
  takeout: (
    <>
      <path d="M28 12H32V32H35V12H39V32H42V12H46V36C46 42 42 45 40 46V92H34V46C32 45 28 42 28 36Z" fill={ONE} />
      <path d="M58 40H108V86C108 90 105 92 102 92H64C61 92 58 90 58 86Z" fill={TWO} />
      <path d="M54 28H112V40H54Z" fill={ONE} />
      <path d="M72 18H94V28H88V23H78V28H72Z" fill={ONE} />
      <path d="M58 58H108V64H58Z" fill={PAPER} />
      <path d="M126 10C134 10 137 20 137 28S133 43 129 45V92H123V45C119 43 115 36 115 28S118 10 126 10Z" fill={ONE} />
    </>
  ),
  /** A house with a lit window. */
  home: (
    <>
      <path d="M100 16H110V34H100Z" fill={ONE} />
      <path d="M80 10L128 48H116V92H44V48H32Z" fill={ONE} />
      <path d="M56 54H74V72H56Z" fill={TWO} />
      <path d="M86 54H104V92H86Z" fill={TWO} />
      <path d="M64 54H66V72H64ZM56 62H74V64H56Z" fill={ONE} />
      <circle cx="99" cy="74" r="2.4" fill={PAPER} />
    </>
  ),
  /** An empty bin. */
  waste: (
    <>
      <path d="M70 12H90V20H122V29H38V20H70Z" fill={ONE} />
      <path d="M46 35H114L108 92H52Z" fill={ONE} />
      <path d="M62 44H68L70 84H64ZM77 44H83V84H77ZM92 44H98L96 84H90Z" fill={TWO} />
    </>
  ),
  /** A shirt. */
  clothes: (
    <>
      <path d="M62 14H70C72 24 88 24 90 14H98L132 32L122 54L108 48V92H52V48L38 54L28 32Z" fill={ONE} />
      <path d="M52 58H108V66H52ZM52 74H108V78H52Z" fill={TWO} />
    </>
  ),
  /** A bicycle. */
  transport: (
    <>
      <circle cx="46" cy="66" r="25" fill={ONE} />
      <circle cx="46" cy="66" r="18" fill={PAPER} />
      <circle cx="114" cy="66" r="25" fill={ONE} />
      <circle cx="114" cy="66" r="18" fill={PAPER} />
      <path d="M46 69L62 34H96L114 66L110 69L95 43L78 69ZM56 62H74L89 40H66Z" fillRule="evenodd" fill={TWO} />
      <path d="M52 26H72V32H64V38H58V32H52ZM90 18H106V24H98L101 40L95 42Z" fill={ONE} />
      <circle cx="46" cy="66" r="4" fill={ONE} />
      <circle cx="114" cy="66" r="4" fill={ONE} />
    </>
  ),
  /** A suitcase with stickers. */
  travel: (
    <>
      <path d="M62 14H98V30H90V22H70V30H62Z" fill={ONE} />
      <path d="M34 30H126C129 30 131 32 131 35V86C131 89 129 91 126 91H34C31 91 29 89 29 86V35C29 32 31 30 34 30Z" fill={ONE} />
      <path d="M44 30H52V91H44ZM108 30H116V91H108Z" fill={TWO} />
      <path d={FLAME} transform="translate(79 78) scale(0.75)" fill={PAPER} />
    </>
  ),
  /** A plug. */
  appliances: (
    <>
      <path d="M62 8H70V30H62ZM90 8H98V30H90Z" fill={TWO} />
      <path d="M50 28H110V48C110 62 98 70 86 70H74C62 70 50 62 50 48Z" fill={ONE} />
      <path d="M76 68H84V80C84 90 112 78 112 92H104C104 88 76 96 76 80Z" fill={ONE} />
      <path d="M84 34L70 52H78L74 64L90 46H82Z" fill={PAPER} />
    </>
  ),
  /** A folded newspaper. */
  news: (
    <>
      <path d="M36 14H112V92H46C40 92 36 88 36 82Z" fill={ONE} />
      <path d="M112 30H126V82C126 88 122 92 117 92H112Z" fill={TWO} />
      <path d="M46 24H102V38H46Z" fill={TWO} />
      <path d="M46 46H70V72H46ZM76 46H102V51H76ZM76 57H102V62H76ZM76 68H102V72H76ZM46 79H102V83H46Z" fill={PAPER} />
    </>
  ),
  /** A letter. */
  letter: (
    <>
      <path d="M32 24H128V84H32Z" fill={ONE} />
      <path d="M32 24H128L80 62Z" fill={TWO} />
      <path d="M32 24L80 62L128 24V30L80 68L32 30Z" fill={PAPER} />
    </>
  ),
  /** A parcel tied with string. */
  parcel: (
    <>
      <path d="M40 36H120V92H40Z" fill={ONE} />
      <path d="M75 36H85V92H75ZM40 59H120V67H40Z" fill={TWO} />
      <path d="M80 36C66 36 54 30 58 20S78 20 80 36C82 20 98 10 102 20S94 36 80 36Z" fill={TWO} />
    </>
  ),
  /** A key. */
  key: (
    <>
      <path d="M50 28A22 22 0 1 0 50 72A22 22 0 0 0 70 57H100V72H110V57H118V66H128V46H70A22 22 0 0 0 50 28ZM46 42A8 8 0 1 1 46 58A8 8 0 0 1 46 42Z" fillRule="evenodd" fill={ONE} />
      <path d={FLAME} transform="translate(118 34) scale(0.5)" fill={TWO} />
    </>
  ),
  /** Two matches sharing one flame. */
  together: (
    <>
      <path d={FLAME} transform="translate(80 40) scale(0.86)" fill={TWO} />
      <path d={FLAME} transform="translate(80 38) scale(0.38)" fill={PAPER} />
      <path d="M77 34L83 37L58 93H52ZM83 34L77 37L102 93H108Z" fill={ONE} />
    </>
  ),
  /** A burnt match. */
  burnt: (
    <>
      <path d="M52 86L84 46L89 50L58 91Z" fill={ONE} />
      <path d="M84 46C90 38 88 30 96 26C104 24 108 32 102 38C98 42 94 46 89 50Z" fill={TWO} />
      <path d="M104 22C96 16 112 12 104 4H110C118 12 102 16 110 22Z" fill={ONE} />
    </>
  ),
  /** A bag. */
  bag: (
    <>
      <path d="M58 40C58 6 102 6 102 40H95C95 15 65 15 65 40Z" fill={ONE} />
      <path d="M42 36H118L112 92H48Z" fill={ONE} />
      <path d={FLAME} transform="translate(79 84) scale(0.9)" fill={TWO} />
    </>
  ),
} as const

export type LabelArtName = keyof typeof DRAWINGS

export const LABEL_ART_NAMES = Object.keys(DRAWINGS) as LabelArtName[]

interface LabelArtProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: LabelArtName
}

/** Decorative: whatever it illustrates is named in the text beside it. */
export function LabelArt({ name, ...props }: LabelArtProps) {
  return (
    <svg viewBox="20 0 120 100" aria-hidden="true" focusable="false" {...props}>
      {DRAWINGS[name]}
    </svg>
  )
}
