import {
  Sparkle, Hourglass, Stopwatch,
  AshCap, PikaTail, AshPackMark, MasterBall, LotusTile, DualDao, BlueSpiritMask, Glider,
  Platform93, DaCoin, HarryGlasses, SortingHat, WandScarf, CrossedSabers, BlacklightQuill,
} from '@/app/components/scenery/illustrations'
import { Snitch } from '@/app/components/scenery/quidditch'
import CardMarkLabel from '@/app/components/CardMarkLabel'

export type MarkKind = 'journey' | 'hackathons' | 'education' | 'achievements' | 'conferences' | 'skills' | 'coding' | 'opensource' | 'communities'

/**
 * A tiny themed vignette in the corner of each About card. Same idea as the big
 * scenes: Nature in light mode, Space in dark mode (crossfaded by CSS).
 *
 * Every mark is one pop-culture object that says what its card is about:
 *   Nature  Pokémon + Avatar: The Last Airbender      Space  Harry Potter + Star Wars + Gravity Falls
 * Hover, tap or keyboard-focus a mark for its name and a one-line hint (see CardMarkLabel and the LABELS table below).
 */
export const CARD_MARK_KINDS: MarkKind[] = ['journey', 'hackathons', 'education', 'achievements', 'conferences', 'skills', 'coding', 'opensource', 'communities']

/** the artwork of one card mark, in its own 80 × 72 box (both worlds; CSS shows the one that matches the theme). Also what tools/registry.tsx draws for the docs. */
export function CardMarkArt({ kind }: { kind: MarkKind }) {
  return (
      <>
        <g className="scene-nature">{nature(kind)}</g>
        <g className="scene-space">{space(kind)}</g>
        <path d="M6 66 H74" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeDasharray="2 5" opacity={0.5} />
      </>
  )
}

/** what each mark is called and what it says about its card (the hover label): a short description, or a joke that suits both the drawing and the card */
const LABELS: Record<MarkKind, { nature: { name: string; hint: string }; space: { name: string; hint: string } }> = {
  journey: {
    nature: { name: "Ash's cap", hint: 'New region, same cap, another internship.' },
    space: { name: 'Platform 9¾', hint: 'Every career starts by running at a brick wall.' },
  },
  opensource: {
    nature: { name: 'White Lotus tile', hint: 'One tile on the shared board. Pull requests welcome.' },
    space: { name: 'DA coin', hint: 'Warm to the touch whenever a new PR lands.' },
  },
  coding: {
    nature: { name: "Pikachu's tail", hint: 'Charged daily. The streak stays lit.' },
    space: { name: "Harry's glasses", hint: 'The Chosen One, for off-by-one errors.' },
  },
  education: {
    nature: { name: "Ash's backpack", hint: 'Lecture notes, snacks and a rolled-up thesis.' },
    space: { name: 'Sorting Hat', hint: 'Sorted into Machine Intelligence. Hard to argue.' },
  },
  skills: {
    nature: { name: "Zuko's dao", hint: 'Two blades, one honour: Python and PyTorch.' },
    space: { name: 'Lightsabers', hint: 'Elegant tools for a more civilised stack.' },
  },
  achievements: {
    nature: { name: 'Master Ball', hint: 'Never misses. Neither did the scholarship.' },
    space: { name: 'Golden Snitch', hint: 'Caught it. 150 points, plus a scholarship.' },
  },
  conferences: {
    nature: { name: 'Blue Spirit mask', hint: 'Attending incognito. Front row, face covered.' },
    space: { name: 'Blacklight and quill', hint: 'Reveals the hidden slide. The quill exaggerates the notes.' },
  },
  communities: {
    nature: { name: "Aang's glider", hint: 'Flies in to help, teach and occasionally lecture.' },
    space: { name: 'Wand and scarf', hint: 'Ten points to every member who turns up.' },
  },
  // not on any card any more (hackathons have their own section); kept so the docs registry and CARD_MARK_KINDS still resolve
  hackathons: {
    nature: { name: 'Hourglass', hint: 'The deadline, in sand.' },
    space: { name: 'Stopwatch', hint: 'Ship it before it hits zero.' },
  },
}

const GROUND = <path d="M6 66 H74" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeDasharray="2 5" opacity={0.5} />

/** The mark as a button: one per world (Nature, Space), stacked and crossfaded, each with its own label. */
export default function AboutCardIcon({ kind }: { kind: MarkKind }) {
  const label = LABELS[kind]
  return (
      <CardMarkLabel
        marks={[
          { key: 'nature', ...label.nature, icon: <svg className="card-mark" viewBox="0 0 80 72" aria-hidden="true">{nature(kind)}{GROUND}</svg> },
          { key: 'space', ...label.space, icon: <svg className="card-mark" viewBox="0 0 80 72" aria-hidden="true">{space(kind)}{GROUND}</svg> },
        ]}
      />
  )
}

function nature(k: MarkKind) {
  switch (k) {
    case 'journey':      return <AshCap x={38} y={58} s={1} />   // Pokémon: the trainer's journey
    case 'hackathons':   return <Hourglass x={40} y={66} s={1.2} />
    case 'education':    return <AshPackMark x={40} y={66} s={1} />   // Pokémon: the pack of a student on the road
    case 'achievements': return <MasterBall x={40} y={40} s={1} />   // Pokémon: never misses
    case 'conferences':  return <BlueSpiritMask x={40} y={37} s={1} />   // Avatar: attending incognito
    case 'skills':       return <DualDao x={40} y={38} s={1} />   // Avatar: two blades, one honour
    case 'coding':       return <PikaTail x={44} y={64} s={1} />   // Pokémon: energy and streaks
    case 'opensource':   return <LotusTile x={40} y={66} s={1} />   // Avatar: a tile for the shared board
    case 'communities':  return <Glider open tail x={40} y={68} s={0.58} />   // Avatar: the open glider
  }
}

function space(k: MarkKind) {
  switch (k) {
    case 'journey':      return <Platform93 x={40} y={66} s={1} />   // Harry Potter: the journey starts at a wall
    case 'hackathons':   return <Stopwatch x={40} y={66} s={1.2} />
    case 'education':    return <SortingHat x={40} y={66} s={1} />   // Harry Potter: sorted into a house
    case 'achievements': return (<><Snitch x={44} y={38} s={3.6} flutter={false} glow={false} /><Sparkle x={12} y={16} /><Sparkle x={67} y={54} /></>)   // caught it
    case 'conferences':  return <BlacklightQuill x={42} y={66} s={1} />   // Gravity Falls + Harry Potter: reveal it, write it down
    case 'skills':       return <CrossedSabers x={40} y={38} s={1} />   // Star Wars: two blades
    case 'coding':       return <HarryGlasses x={40} y={40} s={1.12} />   // Harry Potter: the Chosen One
    case 'opensource':   return <DaCoin x={40} y={46} s={1} />   // Harry Potter: the coin that warms when something new lands
    case 'communities':  return <WandScarf x={40} y={35} s={1.04} />   // Harry Potter: the club
  }
}
