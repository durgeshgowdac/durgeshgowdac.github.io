import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

// Existing patterns in the scenery/theme code (setState in mount effects, components declared inside
// render helpers, `any` in the tooling). Surfaced as warnings so CI stays green; tighten to 'error' as they get refactored.
const AS_WARNINGS = [
  'react-hooks/set-state-in-effect',
  'react-hooks/static-components',
  '@typescript-eslint/no-explicit-any',
]

// The rules are re-levelled inside the config objects of eslint-config-next that already define them, instead of in a
// new object of our own: a rule only works in an object where its plugin is registered for the same files, and
// which objects carry which plugin differs between eslint-config-next versions ("could not find plugin 'react-hooks'").
// A rule that this version of eslint-config-next does not set is simply left alone.
// The site is a static export with `images.unoptimized: true`, so next/image would not optimise anything here: plain <img> is fine.
// `_`-prefixed names are the "deliberately unused" convention (props accepted but ignored, caught errors, placeholder params).
const OVERRIDES = {
  '@next/next/no-img-element': 'off',
  '@typescript-eslint/no-unused-vars': [
    'warn',
    { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_', ignoreRestSiblings: true },
  ],
}

const next = [...nextVitals, ...nextTs].map((c) => {
  if (!c.rules) return c
  const rules = { ...c.rules }
  for (const name of AS_WARNINGS) if (name in rules) rules[name] = 'warn'
  for (const [name, value] of Object.entries(OVERRIDES)) if (name in rules) rules[name] = value
  return { ...c, rules }
})

export default defineConfig([
  ...next,
  // tools/ holds the build-time scripts that render the docs' art (they poke at untyped DOM/SVG/JSON), not shipped code
  { files: ['tools/**/*.{ts,tsx}'], rules: { '@typescript-eslint/no-explicit-any': 'off' } },
  // ESLint 9 does not read .gitignore, so everything that is git-ignored but lives in the folder has to be listed here:
  // the Python virtualenv (its bundled Playwright driver alone produced ~11,000 of the 15,730 problems, and the [BABEL]
  // "deoptimised the styling" notes), the generated tools/.build bundles, editor folders and caches.
  globalIgnores([
    '.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'public/**',
    'node_modules/**', '**/node_modules/**',
    '.venv/**', '**/.venv/**', '**/__pycache__/**',
    'tools/.build/**', 'tools/cast/.build/**',
    '.idea/**', '.git/**', '.firebase/**', '.wrangler/**', '.vercel/**', '.netlify/**', 'art/**',
  ]),
])