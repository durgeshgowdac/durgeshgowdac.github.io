/**
 * THE ART REGISTRY: one manifest for every drawing the docs show.
 *
 *   PARTS      every illustration component, by name, with the world it lives in. Characters are not a separate list:
 *              a character is just a part that characters.json describes (docs/characters.md), so Aang is drawn once
 *              and appears in the parts library, the contact sheets and the character tables from the same file.
 *   SCENES     compositions photographed in a browser with the site's own stylesheet (strips, page backdrops).
 *   CUTAWAYS   tight, transparent crops of a scene's moving parts (rendered like parts, as baked SVG).
 *
 * Add a drawing here and it shows up in the next `tools/build.sh`: its SVG in both themes, its row in the group
 * sheet, its entry in illustrations.md. build_art.py fails if a part is registered but listed nowhere,
 * or if a scene a page uses has no entry.
 */
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { writeFileSync } from 'node:fs'
import * as I from '@/app/components/scenery/illustrations'
import { AppaSeamlessForm } from '@/app/components/scenery/avatarCast'
import AvatarCliffScene from '@/app/components/scenery/AvatarCliffScene'
import { Harry, Hedwig, Snitch, Quaffle, Bludger, Hoops, Bat, GREEN_LOOK } from '@/app/components/scenery/quidditch'
import { Ferret, Trophy, LionCrest, SnakeCrest } from '@/app/components/scenery/stadium'
import { NATURE, SPACE } from '@/app/components/CardElementMarks'
import { OWL_BEAK, OWL_BODY, OWL_BROW, OWL_EYE, OWL_FACE, OWL_HEAD, OWL_MIRROR, OWL_TRANSFORM, OWL_WING } from '@/app/components/spinnerOwlShapes'
import { MARKS as WM_MARKS, TorchArt, LensArt } from '@/app/components/watermarks/marks'
import AboutStripScene from '@/app/components/AboutStripScene'
import { CardMarkArt, CARD_MARK_KINDS } from '@/app/components/AboutCardIcon'
import { SectionMarkArt, SECTION_KINDS } from '@/app/components/ProjectSectionIcon'
import RocketStagesStrip from './RocketStagesStrip'
import RocketSheet, { SHEET_W, SHEET_H } from './RocketSheet'
import JourneyStrip from '@/app/components/JourneyStrip'
import PageScene from '@/app/components/PageScene'
import DuelScene from '@/app/components/DuelScene'
import HeroDuelStill from '@/app/components/HeroDuelStill'
import ProfileFlight from '@/app/components/ProfileFlight'
import HarryFlight from '@/app/components/HarryFlight'
import SpaceNotFoundScene from '@/app/components/SpaceNotFoundScene'

type Theme = 'light' | 'dark'

// ───────────────────────── parts ─────────────────────────
export type Group = {
  id: string; title: string; blurb: string
  /** the theme the group's characters live in (their canonical picture), and the themes its sheet is drawn in */
  home: Theme; sheets: Theme[]
  /** parts that belong to ONE world (the others are drawn in both): they live in that world's palette and only appear on that world's sheet */
  worlds?: Record<string, 'nature' | 'space'>
  /** the 24 × 24 emblems, drawn on a fixed square instead of cropped to their bounds */
  marks?: boolean
  parts: Record<string, any>
}
// The finished marks, drawn at their own size: an About card vignette is an 80 × 72 box, a project-section patch is 96 × 96. Each is both worlds in one piece
// (CSS picks the one that matches the theme), so the Nature version is the light drawing and the Space version is the dark one. Base-centre at the origin, like every part.
const cap = (k: string) => k[0].toUpperCase() + k.slice(1)
// A mark has a fixed box, so it declares its frame (`view`) and render.py bakes exactly that box instead of measuring the art (which would count whatever a patch clips away).
const markFrame = (w: number, h: number, art: ReactNode) => Object.assign(() => <g transform={`translate(${-w / 2} ${-h})`}>{art}</g>, { view: [-w / 2, -h, w, h] as [number, number, number, number] })
const cardMarks = Object.fromEntries(CARD_MARK_KINDS.map(k => ['Card' + cap(k), markFrame(80, 72, <CardMarkArt kind={k} />)]))
const sectionMarks = Object.fromEntries(SECTION_KINDS.map(k => ['Section' + cap(k), markFrame(96, 96, <SectionMarkArt kind={k} />)]))
const mark = (prefix: string, slug: string, M: any) => [prefix + slug.replace(/\s+/g, ''), M] as const
// Nature: MarkAir, MarkWater, MarkEarth, MarkFire.  Space (The Owl House glyphs): GlyphLight, GlyphIce, GlyphPlant, GlyphFire ("Fire" is in both sets, so the two must not share an id).
const markParts = (list: typeof NATURE, prefix = 'Mark') => Object.fromEntries(list.map(m => mark(prefix, m.name, m.Mark)))

// The watermark doodles (the 64 × 64 margin marks of the Work, About and 404 pages). A doodle is plain ink on a transparent box and takes its colour from the wrapper, so each one is drawn
// inside a `.wm` host exactly as the page does it: the stylesheet gives the ink, the warm accent (.w, .ws) and the dimmer line (.d). Hidden parts stay hidden: this is the doodle as a visitor first meets it.
const wmInk = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const wmMark = (id: string, node: ReactNode) => markFrame(64, 64, <g className={`wm wm-${id}`} style={{ opacity: 1 }} {...wmInk}>{node}</g>)
// the four nation emblems are named in words (WmFireNation …), not the run-together ids the code uses
const WM_NAMES: Record<string, string> = { firenation: 'FireNation', earthkingdom: 'EarthKingdom', airnomads: 'AirNomads', watertribe: 'WaterTribe' }
const watermarks = Object.fromEntries([
  ...Object.entries(WM_MARKS).map(([id, node]) => ['Wm' + (WM_NAMES[id] ?? cap(id)), wmMark(id, node)]),
  ['WmTorch', markFrame(48, 48, <TorchArt />)],   // both cursors are self-contained <svg>s that size themselves to the frame
  ['WmLens', markFrame(64, 64, <LensArt />)],
])

export const GROUPS: Group[] = [
  { id: 'nature', title: 'The Nature world', blurb: 'Trees, critters and campsite things. The trail, drawn one outline at a time.', home: 'light', sheets: ['light', 'dark'],
    parts: Object.fromEntries(['Pine', 'RoundTree', 'Sun', 'Cloud', 'Bird', 'Butterfly', 'Firefly', 'Fox', 'FoxWalk', 'Rabbit', 'Deer', 'Owl', 'Mushrooms', 'Flower', 'FlowerClassic', 'Fern', 'Mountain', 'Peak', 'Cabin', 'Campfire', 'Tent', 'Signpost', 'Cairn', 'Hiker', 'Lantern', 'Balloon', 'KiteFlyers', 'CoconutPalm', 'CoconutBreak', 'Boulder', 'Rock', 'Volleyball', 'Net'].map(n => [n, (I as any)[n]])) },
  { id: 'space', title: 'The Space world', blurb: 'Rockets, rovers and rocks. Launch pad to the far side of the moon.', home: 'dark', sheets: ['dark', 'light'],
    parts: Object.fromEntries(['Planet', 'Moon', 'Sparkle', 'Comet', 'Asteroid', 'Crater', 'Rocket', 'LaunchTower', 'Lander', 'Astronaut', 'Alien', 'Ufo', 'Satellite', 'Dish', 'Rover', 'Flag', 'SpaceStation', 'Beacon', 'Countdown', 'Abduction', 'Aurora', 'Nebula'].map(n => [n, (I as any)[n]])) },
  { id: 'marks', title: 'Card and section marks', blurb: 'The small vignettes in the corner of every About card (nine, named Card…) and every project-page section heading (seven round patches, named Section…). Each finished mark is drawn twice, a Nature one and a different Space one, and both are shown below. The parts in front are the ingredients, each listed under the world it belongs to: Hourglass, Binoculars, Medal and Backpack are Nature; Stopwatch, MissionPatch and Telescope (not used on the site yet) are Space. The chapter badges (Ch. 02 and so on) are text only, so they have no drawing.', home: 'light', sheets: ['light', 'dark'],
    worlds: { Hourglass: 'nature', Binoculars: 'nature', Medal: 'nature', Backpack: 'nature', Stopwatch: 'space', MissionPatch: 'space', Telescope: 'space' },
    parts: { ...Object.fromEntries(['Binoculars', 'Medal', 'Backpack', 'MissionPatch', 'Hourglass', 'Stopwatch', 'Telescope'].map(n => [n, (I as any)[n]])), ...cardMarks, ...sectionMarks } },
  { id: 'avatar', title: 'Avatar: The Last Airbender', blurb: 'Nature mode. Everyone is drawn from scratch and nobody is to scale.', home: 'light', sheets: ['light'],
    parts: Object.fromEntries(['Aang', 'AangGlide', 'AangMeditate', 'MeditationRock', 'AangAvatarState', 'Glider', 'Appa', 'Momo', 'MomoFly', 'Sokka', 'Boomerang', 'Katara', 'Toph', 'Zuko', 'Iroh', 'CabbageMerchant', 'Cabbage'].map(n => [n, (I as any)[n]])
        .concat([['AppaSeamless', AppaSeamlessForm]])) },
  { id: 'pokemon', title: 'Pokémon', blurb: 'Nature mode. One trainer, one electric mouse, and a very large nap.', home: 'light', sheets: ['light'],
    parts: Object.fromEntries(['Ash', 'Pikachu', 'Ball', 'AshPack', 'Snorlax', 'Zzz'].map(n => [n, (I as any)[n]])) },
  { id: 'starwars', title: 'Star Wars', blurb: 'Space mode. A very polite duel and the ship that arrives for it.', home: 'dark', sheets: ['dark'],
    parts: { Luke: I.Luke, Vader: I.Vader, Grogu: I.Grogu, Falcon: I.Falcon } },
  { id: 'gravityfalls', title: 'Gravity Falls', blurb: 'Space mode. The cast of "Portal Under Pressure" and its woods.', home: 'dark', sheets: ['dark'],
    parts: Object.fromEntries(['Dipper', 'Mabel', 'Stan', 'Soos', 'Ford', 'BillCipher', 'UniversePortal', 'Console', 'MysteryShack', 'GfGnome', 'GfMushroom', 'GfEye', 'GfBoulder', 'GfLamp'].map(n => [n, (I as any)[n]])) },
  { id: 'harrypotter', title: 'Harry Potter', blurb: 'Space mode. A Seeker, an owl, a ferret and a very small, very fast ball.', home: 'dark', sheets: ['dark'],
    parts: { Harry, Draco: (p: any) => <Harry look={GREEN_LOOK} {...p} />, Hedwig, Snitch, Ferret, Quaffle, Bludger, Hoops, Bat, Trophy, LionCrest, SnakeCrest } },
  { id: 'popmarks', title: 'Pop-culture card marks', blurb: 'The single-object props behind the About cards: Pokémon and Avatar in Nature; Harry Potter, Star Wars and Gravity Falls in Space. Each is drawn at the card marks\' own line weight, so none of them is a scaled-up scene part with a fattened outline.', home: 'light', sheets: ['light', 'dark'],
    worlds: { AshCap: 'nature', PikaTail: 'nature', AshPackMark: 'nature', MasterBall: 'nature', LotusTile: 'nature', DualDao: 'nature', BlueSpiritMask: 'nature', Platform93: 'space', HarryGlasses: 'space', SortingHat: 'space', WandScarf: 'space', MarauderMap: 'space', CrossedSabers: 'space', Blacklight: 'space', GoldenSnitch: 'space' },
    parts: Object.fromEntries(['AshCap', 'PikaTail', 'AshPackMark', 'MasterBall', 'LotusTile', 'DualDao', 'BlueSpiritMask', 'Platform93', 'HarryGlasses', 'SortingHat', 'WandScarf', 'MarauderMap', 'CrossedSabers', 'Blacklight', 'GoldenSnitch'].map(n => [n, (I as any)[n]])) },
  { id: 'owlhouse', title: 'The Owl House', blurb: 'Space mode. Eda\'s crooked house with its round owl-eye window and the tower behind it (the Space About header), the skeleton of the Titan that lies half-buried beside it (the Boiling Isles are its carcass: it lies on its back, the horned skull looking up at a raised, finger-pointing hand, with the ribcage, a bent leg and a straight one), and the owl that sits at the centre of the Space loading ring.', home: 'dark', sheets: ['dark'],
    parts: { OwlHouse: I.OwlHouse, TitanSkeleton: I.TitanSkeleton, SpinnerOwl: Object.assign(() => {   // SpinnerOwl itself is an HTML <div> around an <svg>, so its shapes are drawn here, same layers, same tokens
      const ink = { stroke: 'var(--mark-ink)', strokeLinejoin: 'round', strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' } as const
      const edge = { ...ink, strokeWidth: 1.4 }, fine = { ...ink, strokeWidth: 1.1 }
      return <g transform={`translate(-50 -125) ${OWL_TRANSFORM}`}>
        <path d={OWL_HEAD} fill="var(--owl-dark)" {...edge} /><path d={OWL_BODY} fill="var(--owl-body)" {...edge} />
        <path d={OWL_WING} fill="var(--owl-dark)" {...edge} /><path d={OWL_WING} fill="var(--owl-dark)" {...edge} transform={OWL_MIRROR} />
        <path d={OWL_FACE} fill="var(--owl-face)" {...edge} /><path d={OWL_BROW} fill="none" {...fine} />
        <path d={OWL_EYE} fill="var(--owl-eye)" {...fine} /><g transform={OWL_MIRROR}><path d={OWL_EYE} fill="var(--owl-eye)" {...fine} /></g>
        <path d={OWL_BEAK} fill="var(--owl-eye)" {...fine} />
      </g>
    }, { view: [-50, -125, 100, 130] as [number, number, number, number] }) } },
  { id: 'watermarks', title: 'Watermark doodles', blurb: 'The 64 × 64 margin doodles of the Work, About and 404 pages, and the two cursors that replace the pointer (the torch and the magnifier). Each is drawn once in the ink of its world; the hidden parts (the duck\'s glasses, the cat, the drawn-on-scroll paths) are shown in their rest state. How each one moves is in watermarks.md.', home: 'light', sheets: ['light', 'dark'], marks: false,
    parts: watermarks },
  { id: 'elements', title: 'Element marks', blurb: 'The four-emblem row on every hackathon card and the four marks that ride the loading ring: Nature is the four elements of Avatar, Space the four glyphs of The Owl House.', home: 'light', sheets: ['light', 'dark'], marks: true,
    parts: { ...markParts(NATURE), ...markParts(SPACE, 'Glyph') } },
]

// A part's home theme: Nature groups live in the day palette, Space groups in the night palette (the Star Wars factions are Space, whatever group holds them).
export const homeOf = (g: Group, id: string): Theme => (g.worlds?.[id] ? (g.worlds[id] === 'space' ? 'dark' : 'light') : g.id === 'elements' ? (SPACE.some(m => 'Glyph' + m.name.replace(/\s+/g, '') === id) ? 'dark' : 'light') : g.home)

// ───────────────────────── cutaways ─────────────────────────
// Tight crops, transparent. `view` fixes the frame where a scene is a whole picture rather than a cluster of figures.
export const CUTAWAYS = [
  { id: 'avatar-group', theme: 'light' as Theme, title: 'The Avatar group portrait', where: 'The Avatar party (project-page header) and the Appa flight scene (About, 404)',
    blurb: 'Appa, Toph, Sokka, Katara and Aang, with Momo up in the saddle. Nobody is panicking.', el: <AvatarCliffScene /> },
  { id: 'harry-flight', theme: 'dark' as Theme, title: 'Harry and Hedwig', where: 'Space flight scene (hero, About, small-screen profile flight)',
    blurb: 'Same angle as Appa, different mode of transport.', el: <HarryFlight reduce w={640} say={['To the skies, Hedwig.']} /> },
  { id: 'duel-still', theme: 'dark' as Theme, title: 'The duel, paused', where: 'Contact section (Space); frozen on the hero ground',
    blurb: 'Luke, Vader and Grogu in one calm frame. The real thing moves.',
    el: <g><g transform="translate(-86 0)"><I.Grogu s={1.1} /></g><g transform="translate(40 0)"><HeroDuelStill k={1} /></g></g> },
  { id: 'blast-planet', theme: 'dark' as Theme, title: 'The planet blast', where: 'Hero (Space), where the rocket lands; the Sports cricket shot hits the same planet',
    blurb: 'The ringed planet takes a direct hit, goes up in seven chunks and a core, and grows back for the next round. Cartoon physics, on a 12 s loop.',
    view: [-215, -150, 430, 300] as [number, number, number, number],
    el: <I.BlastPlanet x={0} y={0} r={52} tilt={-16} at={[-47.1, 22]} dur={12} hit={2.5} gone={8} back0={8.8} back1={10.3} /> },
  { id: 'space-404', theme: 'dark' as Theme, title: 'The Space 404', where: '404 page (Space)',
    blurb: 'Wrong galaxy. Wrong school.', view: [0, 0, 320, 170] as [number, number, number, number], el: <SpaceNotFoundScene /> },
]

// ───────────────────────── scenes ─────────────────────────
// Each renders once per theme it lives in (light = Nature, dark = Space) in a box of the size the site gives it.
// bg 'strip' keeps the strip's own sky gradient (.card-art, scenery-postcards.css); 'page' paints the page background behind a full-width backdrop.
type Scene = { id: string; title: string; blurb: string; where: string; themes: Theme[]; w: number; h: number; bg: 'strip' | 'page'; el: any; shot: string
  /** shown in illustrations.md (right after the group `after`) instead of scenes.md; `notes` is markdown printed under the picture */ doc?: 'illustrations'; after?: string; notes?: string }
const strip = (kind: 'catch' | 'sky' | 'sports' | 'hackathons') => <AboutStripScene kind={kind} wide />
const page = (children: any, h: number) => <div style={{ position: 'relative', width: 1440, height: h }}>{children}</div>
const BOTH: Theme[] = ['light', 'dark']

export const SCENES: Scene[] = [
  { id: 'about-catch', title: 'Chapter 01: The Catch', where: 'About, Chapter 01 header', themes: BOTH, w: 780, h: 150, bg: 'strip', shot: '.card-art', el: strip('catch'),
    blurb: 'Nature: Ash walks up to a very large, very asleep Snorlax and throws the ball. Space: Harry chases the Snitch over a far-off Quidditch match.' },
  { id: 'about-inspiration', title: 'Inspiration', where: 'About, Inspiration section', themes: BOTH, w: 780, h: 150, bg: 'strip', shot: '.card-art', el: strip('sky'),
    blurb: 'Nature: fireflies drifting through a woodland treeline. Space: eight stars for eight inspirations, joined like a real asterism over a lunar ridge, with a lander and a flag.' },
  { id: 'about-hackathons', title: 'Building Under Pressure', where: 'About, Hackathons section; the closing strip of every project page', themes: BOTH, w: 780, h: 150, bg: 'strip', shot: '.card-art', el: strip('hackathons'),
    blurb: 'The hackathon strip. Nature is "Four Elements, One Deadline" from Avatar: the comet is due, the demo is at noon and nothing is built. Zuko and Katara practise, Toph lifts Aang\'s rock, and at the eclipse Aang rises into the Avatar State, lifting the camp and Cai\'s cabbage stall with him, then settles for lunch. Space is "Portal Under Pressure" from Gravity Falls: Dipper, Mabel, Stan and Soos count down at the portal, Bill looms, Ford steps out.' },
  { id: 'about-sports', title: 'Sports & Athleticism', where: 'About, Sports section', themes: BOTH, w: 780, h: 150, bg: 'strip', shot: '.card-art', el: strip('sports'),
    blurb: 'Volleyball, a Taekwondo board break and a cricket shot that ends badly for the Sun (Nature) or the ringed planet (Space).' },
  { id: 'home-journey', title: 'The journey strip', where: 'Home, Journey section', themes: BOTH, w: 780, h: 150, bg: 'strip', shot: '.card-art', el: <div className="card-art card-art--journey"><JourneyStrip /></div>,
    blurb: 'The Trail by day, the Trajectory by night.' },
  { id: 'page-hero', title: 'The hero', where: 'Home, top of the page', themes: BOTH, w: 1440, h: 800, bg: 'page', shot: '.scene', el: page(<PageScene />, 800),
    blurb: 'Nature: Aang on his rock, Appa flying into the sun, a summit with Toph. Space: the same ground, from launch pad to the far side of the moon.' },
  { id: 'page-about', title: 'The About backdrop', where: 'About, top of the page', themes: BOTH, w: 1440, h: 760, bg: 'page', shot: '.scene', el: page(<PageScene variant="about" />, 760),
    blurb: 'A top sky under the header, a ground band and the About focal scene. In Space the middle ground holds the lander, the Owl House, the Titan\'s skeleton, the rover and the saucer.' },
  { id: 'page-project', title: 'The project backdrop', where: 'Project pages, top of the page', themes: BOTH, w: 1440, h: 420, bg: 'page', shot: '.scene', el: page(<PageScene variant="project" />, 420),
    blurb: 'A quiet sky and a short ground for the case-study pages.' },
  { id: 'page-contact', title: 'The Contact scene', where: 'Home and About, Contact section', themes: BOTH, w: 1440, h: 600, bg: 'page', shot: '.contact-wrap',
    el: <div className="contact-wrap" style={{ position: 'relative', width: 1440, height: 600 }}><PageScene variant="contact" /><DuelScene /></div>,
    blurb: 'Nature: the Avatar gang and the boomerang gag. Space: the lunar ground with the Star Wars duel on it ("A Family Matter", Grogu\'s punchline last).' },
  { id: 'rocket-stages', title: 'The rocket, stage by stage', where: 'Docs only: the hero launch and the journey strip fly this same rocket', themes: ['dark'], w: 780, h: 150, bg: 'strip', shot: '.card-art',
    el: <div className="card-art card-art--journey"><RocketStagesStrip /></div>,
    blurb: 'Left: the three-stage rocket with a caption and a lamp for every event (ignition, lift-off, cut-off, separation, fairing jettison). Right: the same rocket coming apart. Watch it, because the stills only show it on the pad.' },
  { id: 'rocket-sheet', title: 'The rocket, piece by piece', where: 'Docs only: the launch vehicle of the hero and the journey strip', themes: BOTH, w: SHEET_W, h: SHEET_H, bg: 'page', shot: '.rsheet', doc: 'illustrations', after: 'space',
    el: <div className="rsheet" style={{ width: SHEET_W, height: SHEET_H, color: 'var(--sc-line)' }}><RocketSheet /></div>,
    blurb: 'The full three-stage stack and each of its parts, standing upright and still. They take their turn one after another, left to right: the full stack ignites, then stage 1, stage 2 and stage 3, then the fairing swings open and shut, then the single-body rocket ignites and breaks apart. The label under each title says what it is doing; the still frame shows every engine lit and the fairing both closed and split.',
    notes: [
      '- **Full stack.** The assembled rocket, 88 units tall: fairing and capsule on top, then stage 3, stage 2 and the booster. Only the booster\'s plumes show, because stage 2 and 3 light after it has gone and their nozzles sit inside the stack.',
      '- **Stage 1, the booster.** The widest piece: a tank with three engines in a cluster (the centre plume is the longest), swept fins and an interstage collar on top. It lights first. On a flight its outer pair shut down 0.3 s before the centre engine, then it coasts for a second and is let go.',
      '- **Stage 2, the middle stage.** A narrower tank with one big bell built for vacuum, so its plume is wide and soft. The bell is hidden inside the booster\'s interstage until the booster is gone; it lights 1.6 s after the separation and the plume blooms slowly.',
      '- **Stage 3 and the payload.** The small upper stage, with a little bell nested in stage 2\'s top ring and the payload capsule (with its window) on top. It lights last and is never dropped: it burns to the end of the flight.',
      '- **Fairing.** The two-piece nose cone with its accent band, closed over the capsule. On a flight it splits during the second stage\'s burn and the halves swing away; here it is shown closed, then opening (each half moves out and turns outward from the base), then closing again.',
      '- **Break-up.** This is the single-body `Rocket` (not the stack), clipped along torn edges. It stands whole, ignites, then comes apart in place: a flash and a ring of sparks at the seam, smoke, and five pieces (nose cone, upper body, tail with its engine still burning, two fins), each with its own tumble.',
      '',
      'One 24 s clock, one cell at a time: full stack 0.8 to 3.8 s, stage 1 4.6 to 7.6 s, stage 2 8.4 to 11.2 s, stage 3 12.0 to 14.6 s, fairing 15.2 to 19.4 s, break-up 19.6 to 23.8 s. The windows are in `tools/RocketSheet.tsx`.',
    ].join('\n') },
  { id: 'about-profile-flight', title: 'The profile flight', where: 'About, under the Download Resume button on screens up to 900 px wide', themes: BOTH, w: 860, h: 200, bg: 'page', shot: '.pfw',
    el: <div className="pfw" style={{ width: 860, height: 200 }}><style>{'.pfw .profile-flight{display:block;width:860px;height:200px;margin:0;color:var(--sc-line)}'}</style><ProfileFlight /></div>,
    blurb: 'Nature: Appa and the gang over a small range. Space: Harry on his Nimbus 2000 with Hedwig over a lunar ridge. Wider screens get the same flights as the About hero\'s background instead.' },
]

// ───────────────────────── write the build file ─────────────────────────
const out: any = { groups: [], cutaways: [], scenes: SCENES.map(({ el, ...m }) => m), renders: [] }
for (const g of GROUPS) {
  const parts: any[] = []
  for (const [id, C] of Object.entries(g.parts)) {
    const home = homeOf(g, id)
    for (const theme of ['light', 'dark'] as Theme[]) {
      try { parts.push({ id, theme, home: theme === home, view: (C as any).view ?? null, svg: renderToStaticMarkup(<C />) }) }
      catch (e: any) { console.error('FAIL part', g.id, id, theme, String(e.message).slice(0, 160)) }
    }
  }
  out.groups.push({ id: g.id, title: g.title, blurb: g.blurb, home: g.home, sheets: g.sheets, worlds: g.worlds ?? {}, marks: !!g.marks, ids: Object.keys(g.parts), parts })
}
for (const c of CUTAWAYS) {
  try { out.cutaways.push({ id: c.id, theme: c.theme, title: c.title, where: c.where, blurb: c.blurb, view: (c as any).view ?? null, svg: renderToStaticMarkup(c.el) }) }
  catch (e: any) { console.error('FAIL cutaway', c.id, String(e.message).slice(0, 160)) }
}
for (const s of SCENES) for (const theme of s.themes) {
  try { out.renders.push({ id: s.id, theme, w: s.w, h: s.h, bg: s.bg, shot: s.shot, svg: renderToStaticMarkup(s.el) }) }
  catch (e: any) { console.error('FAIL scene', s.id, theme, String(e.message).slice(0, 160)) }
}
writeFileSync(process.env.OUT_JSON!, JSON.stringify(out))
const np = out.groups.reduce((n: number, g: any) => n + g.parts.length, 0)
console.log(`rendered ${np / 2} parts x2 themes, ${out.cutaways.length} cutaways, ${out.renders.length} scene renders`)