/**
 * Dumps the real markup of every watermark doodle (the same <svg class="wm-svg"> the page renders) plus the two cursors,
 * so tools/watermarks.py can drop each into a page that loads the site's own stylesheets and film its states.
 * Output: OUT_JSON (default tools/.build/wm.json)  →  { marks: { id: "<svg…>" }, torch: "<svg…>", lens: "<svg…>" }
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { writeFileSync } from 'fs'
import { MARKS, TorchArt, LensArt } from '@/app/components/watermarks/marks'
import { WmSvg } from '@/app/components/watermarks/WmLayer'
import { EGG_INFO, EGG_DIFFICULTY, EGG_FACT } from '@/app/components/watermarks/eggInfo'
import { EGGS, EGGS_BY_PAGE, WORK_PROJECTS, ABOUT_HANDBOOK, ABOUT_PRESSURE, ABOUT_INSPIRATION, ABOUT_SPORTS, NOT_FOUND } from '@/app/components/watermarks/presets'

const marks: Record<string, string> = {}
for (const id of Object.keys(MARKS)) marks[id] = renderToStaticMarkup(<WmSvg id={id as any} />)
const placements = { work: WORK_PROJECTS, about: [...ABOUT_HANDBOOK, ABOUT_PRESSURE, ABOUT_INSPIRATION, ABOUT_SPORTS].flat(), '404': NOT_FOUND } as any
writeFileSync(process.env.OUT_JSON || 'tools/.build/wm.json', JSON.stringify({
  marks, torch: renderToStaticMarkup(<TorchArt />), lens: renderToStaticMarkup(<LensArt />),
  eggs: EGGS, eggInfo: EGG_INFO, difficulty: EGG_DIFFICULTY, fact: EGG_FACT, byPage: EGGS_BY_PAGE,
  sections: { Projects: WORK_PROJECTS, Handbook: ABOUT_HANDBOOK, 'Building Under Pressure': ABOUT_PRESSURE, Inspiration: ABOUT_INSPIRATION, Sports: ABOUT_SPORTS, '404': NOT_FOUND },
}, null, 1))
console.log('dumped', Object.keys(marks).length, 'marks')
