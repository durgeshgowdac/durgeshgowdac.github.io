/**
 * The Owl House (Eda's home from the show), traced from the reference art for the Space world's About header: origin = the middle of the house on the ground,
 * ~100 tall to the top of the tower and ~80 across. The crooked lavender plaster house with its flared dark roof ribbons, the round stained-glass "owl eye"
 * window (a tall coral lens inside a dark lead double outline, ringed by irregular amber, cream and light panes), the pink porch hood with its hanging lantern, the
 * arched door with a golden heart knocker, the lit arched windows, the chimney with its two pipes, the wind chime and the stone annex on the right.
 * Behind it, the tower: a scalloped parapet ring, above it the tall broken dark wall, the C-shaped arm on the left (its inner face lit warm) and the low lit wall on
 * the right with a tiny figure on it; slit windows, a mass of dark red leaves at the foot and a wall at its base.
 * Coloured after the night reference: slate-blue tower and plaster, near-black roof trim with a rose rim light, a warm red glow behind the tower top, a cream/amber/pink eye,
 * a pale light pool at the door. Each colour is a mix of a night-reference tint with a --sc-* token, so the house still follows the theme.
 */
import { F, GLOW, L, P, type PlaceProps } from './core'

const OWL_TOWER = 'color-mix(in srgb, #46556f 84%, var(--sc-near))'
const OWL_TOWER_DARK = 'color-mix(in srgb, #262b45 84%, var(--sc-door))'
const OWL_TOWER_SIDE = 'color-mix(in srgb, #52617a 84%, var(--sc-near))'
const OWL_PLASTER = 'color-mix(in srgb, #5f7a94 84%, var(--sc-near))'
const OWL_TRIM = 'color-mix(in srgb, #181b32 80%, var(--sc-door))'
const OWL_PORCH = 'color-mix(in srgb, #b98a94 86%, var(--sc-sign))'
const OWL_DOOR = 'color-mix(in srgb, #8a3d45 86%, var(--sc-door))'
const OWL_WOOD = 'color-mix(in srgb, #7a3c44 86%, var(--sc-door))'
const OWL_STONE = 'color-mix(in srgb, #3c5662 84%, var(--sc-near))'
const OWL_STONE_DARK = 'color-mix(in srgb, #1a232c 80%, var(--sc-door))'
const OWL_LEAF = 'color-mix(in srgb, #6a3440 86%, var(--sc-door))'
const OWL_PINK = 'color-mix(in srgb, #f08a92 90%, var(--sc-accent))'
const OWL_PANE = 'color-mix(in srgb, #f2a560 90%, var(--sc-accent))'
const OWL_LEAD = 'color-mix(in srgb, #1b1730 80%, var(--sc-door))'
const OWL_GOLD = 'color-mix(in srgb, #c9ced6 90%, var(--sc-snow))'
const OWL_CHIME = 'color-mix(in srgb, #3a6a5a 86%, var(--sc-door))'
const OWL_ROSE = 'color-mix(in srgb, #e8707f 88%, var(--sc-accent))'
const OWL_WINDOW = 'color-mix(in srgb, #f09a8a 90%, var(--sc-accent))'
const OWL_RING = 'color-mix(in srgb, #566782 84%, var(--sc-near))'
const OWL_PALE = 'color-mix(in srgb, #f6eab8 92%, var(--sc-snow))'
const OWL_PANE_LIGHT = 'color-mix(in srgb, #f7c67c 92%, var(--scene-glow))'

export function OwlHouse(p: PlaceProps) {
        return (
            <P {...p}>
                    <ellipse cx={0} cy={0} rx={36} ry={3.1} {...GLOW} opacity={0.1} />
                    <ellipse cx={-21.6} cy={-90} rx={30} ry={30} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <ellipse cx={-21.6} cy={-90} rx={26.6} ry={27.1} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <ellipse cx={-21.6} cy={-90} rx={23.3} ry={24.2} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <ellipse cx={-21.6} cy={-90} rx={19.9} ry={21.4} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <ellipse cx={-21.6} cy={-90} rx={16.6} ry={18.5} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <ellipse cx={-21.6} cy={-90} rx={13.2} ry={15.6} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <ellipse cx={-21.6} cy={-90} rx={10.1} ry={12.7} fill={OWL_ROSE} stroke="none" opacity={0.028} />
                    <path d="M-9.6 0 L10.8 0 L15.6 2.4 L0 3.5 L-12 2.4 Z" fill="color-mix(in srgb, #cfe6ee 80%, var(--sc-snow))" stroke="none" opacity={0.8} />
                    <path d="M-4.8 0 L0 3.5 L4.8 0" stroke="color-mix(in srgb, #9cb8c6 80%, var(--sc-snow))" strokeWidth={0.5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6} />
                    <path d="M-12 -75 L-6.6 -75 L-6.6 -71.4 L-8.9 -57.6 L-12 -57.6 Z" {...F} fill={OWL_TOWER_SIDE} strokeWidth={1.2} />
                    <path d="M-45.1 -75 L-11.8 -75 L-11.8 -57.6 L-11.3 -3 L-40.1 -3 L-40.8 -43.8 L-44.2 -71.4 Z" {...F} fill={OWL_TOWER} strokeWidth={1.4} />
                    <path d="M-21.4 -82.7 L-21.1 -81.1 L-17.1 -80.8 L-14.6 -82.7 L-13.1 -83.6 L-7.6 -84.8 L-7 -83.3 L-7 -72.5 L-21.1 -73.1 Z" {...F} fill={OWL_TOWER_SIDE} strokeWidth={1.2} />
                    <path d="M-13.1 -83.3 L-13.2 -80.9 M-10 -84.5 L-10.3 -82.7" {...L} strokeWidth={0.5} opacity={0.35} />
                    <path d="M-37.7 -103.6 L-31 -105.2 L-29.4 -104.5 L-28.7 -102.4 L-27.9 -99.5 L-26.3 -95 L-23 -91.3 L-21.4 -89.3 L-21.2 -83.5 L-35.8 -77.8 L-39.6 -78.8 L-40.2 -80.9 L-39.5 -85.1 L-39.2 -92.3 L-38.3 -97.7 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={1.3} />
                    <path d="M-33.5 -102.7 L-30.8 -102.7 L-30.8 -100.5 L-33.5 -100.5 Z" fill={OWL_TOWER} stroke="none" opacity={0.55} />
                    <path d="M-37.7 -89.3 L-34.5 -89.3 L-34.5 -87.5 L-37.7 -87.5 Z M-29.7 -91.1 L-26.3 -91.1 L-26.3 -89.5 L-29.7 -89.5 Z M-26.7 -86.3 L-23 -86.3 L-23 -84.5 L-26.7 -84.5 Z M-34.7 -82.7 L-31 -82.7 L-31 -80.8 L-34.7 -80.8 Z" fill={OWL_TOWER} stroke="none" opacity={0.45} />
                    <path d="M-46.7 -97.7 C-46.7 -99.2 -45.7 -100 -43.9 -100 L-40.8 -100 C-39.7 -99.8 -39.6 -98.6 -39.8 -96.8 L-42.7 -96.1 C-43.9 -93.5 -44.2 -89.3 -43.4 -85.1 C-42.8 -82.1 -41.4 -79.7 -39.7 -78.7 L-40.8 -74.9 L-44.5 -73.1 L-46.7 -75.5 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={1.3} />
                    <path d="M-43.9 -96.1 C-44.4 -91.1 -43.6 -84.5 -41.4 -80 L-42.4 -79.6 C-44.8 -83.9 -45.6 -90.5 -45 -95.8 Z" fill={OWL_ROSE} stroke="none" />
                    <path d="M-45.7 -98.9 L-42 -98.9 L-42 -97.4 L-45.7 -97.4 Z" fill={OWL_TOWER} stroke="none" opacity={0.5} />
                    <path d="M-46.5 -97.4 L-46.5 -77.9 L-45.6 -75.5" stroke={OWL_ROSE} strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.55} />
                    <path d="M-43.6 -95.8 C-44.1 -91.1 -43.5 -85.1 -41.4 -80.2" {...L} strokeWidth={0.6} opacity={0.5} />
                    <path d="M-44.8 -69.8 C-44.6 -72.4 -41.7 -73.6 -39.3 -74.5 C-32.8 -75.5 -27.9 -76.3 -23 -76.4 C-16.8 -76.4 -11.9 -74.8 -7.3 -73.1 L-6.8 -70.1 L-7.6 -67.7 C-10.6 -66.8 -15.6 -67.1 -19.3 -67.7 C-25.4 -66.8 -34.7 -66.8 -40.2 -67.6 C-42.7 -67.7 -44.2 -68.3 -44.8 -69.8 Z" {...F} fill={OWL_RING} strokeWidth={1.3} />
                    <path d="M-42.2 -69.8 L-42.2 -71.7 Q-42.2 -73.4 -39.9 -73.4 Q-37.7 -73.4 -37.7 -71.7 L-37.7 -69.8 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.8} />
                    <path d="M-33.8 -70.7 L-33.8 -73.8 Q-33.8 -75.7 -31.4 -75.7 Q-29 -75.7 -29 -73.8 L-29 -70.7 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.8} />
                    <path d="M-23.1 -71.8 L-23.1 -74.4 Q-23.1 -76.4 -20.6 -76.4 Q-18 -76.4 -18 -74.4 L-18 -71.8 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.8} />
                    <path d="M-13.2 -70.1 L-13.2 -73.2 Q-13.2 -74.6 -11.4 -74.6 Q-9.7 -74.6 -9.7 -73.2 L-9.7 -70.1 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.8} />
                    <path d="M-9.3 -68.1 L-9.3 -71.1 Q-9.3 -71.9 -8.2 -71.9 Q-7.1 -71.9 -7.1 -71.1 L-7.1 -68.1 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.8} />
                    <path d="M-40.7 -47.8 L-38.9 -47.3 L-38.9 -40 L-40.7 -40.4 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.8} />
                    <path d="M-40.2 -46.9 L-40.2 -40.9" stroke="color-mix(in srgb, #ff7a5a 92%, var(--sc-accent))" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.95} />
                    <path d="M-34.4 -62 L-31 -61.6 L-31 -53.9 L-34.4 -54.4 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.9} />
                    <path d="M-33.6 -60.8 L-33.6 -55.3" stroke="color-mix(in srgb, #ff7a5a 92%, var(--sc-accent))" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.95} />
                    <path d="M-40.6 -34.2 C-39.6 -39 -35.8 -40.4 -33.6 -37.8 C-31.7 -40.2 -28.1 -39 -27.6 -34.7 C-25 -33 -23.8 -27 -25.9 -22.2 C-25 -18.6 -26.9 -15 -28.8 -13.6 L-40.1 -13.6 Z" fill={OWL_LEAF} stroke="none" opacity={0.55} />
                    <path d="M-33.6 -37.6 C-32.4 -34.2 -33.6 -31.8 -31.9 -28.2 M-28.1 -34.2 C-28.8 -30.8 -27.6 -27 -28.6 -23.9" {...L} strokeWidth={0.5} opacity={0.35} />
                    <path d="M-39.1 -59.4 L-36.5 -59.4 M-27.6 -56.8 L-24.5 -56.8 M-43.2 -63 L-41 -63 M-21.6 -43.8 L-18.7 -43.8 M-18 -54.6 L-14.9 -54.6" {...L} strokeWidth={0.5} opacity={0.28} />
                    <path d="M-16.9 -81.7 L-15.2 -81.7 L-15.5 -80.6 L-16.7 -80.6 Z" {...F} fill="color-mix(in srgb, #e0364f 70%, var(--sc-door))" strokeWidth={0.5} />
                    <ellipse cx={-16.1} cy={-82.4} rx={0.4} ry={0.4} {...F} fill="snow" strokeWidth={0.4} />
                    <path d="M-16.4 -82.7 L-16.7 -83.4 M-15.7 -82.7 L-15.2 -83.3" stroke="color-mix(in srgb, var(--sc-snow) 70%, var(--sc-line))" strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M-22.8 -58.2 L-16.1 -58.2 L-16.1 -24.4 L-22.8 -22.4 Z" {...F} fill="color-mix(in srgb, #4a3238 86%, var(--sc-door))" strokeWidth={1.2} />
                    <path d="M-22.1 -53.4 L-19.9 -53.4 M-19.2 -48.6 L-16.8 -48.6 M-22.1 -41.4 L-19.4 -41.4 M-19.4 -34.2 L-17 -34.2 M-21.8 -28.2 L-19.7 -28.2" {...L} strokeWidth={0.5} opacity={0.35} />
                    <path d="M-23.8 -63.7 L-15.8 -63.7 L-15.8 -58 L-23.8 -58 Z" {...F} fill="color-mix(in srgb, #3d4960 86%, var(--sc-near))" strokeWidth={1.2} />
                    <path d="M-22.3 -67.8 L-20.5 -67.8 L-20.5 -63.5 L-22.3 -63.5 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.9} />
                    <path d="M-19.2 -68.3 L-17.4 -68.3 L-17.4 -63.5 L-19.2 -63.5 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.9} />
                    <path d="M-44.6 -9.5 Q-44.6 -11.6 -42 -11.9 L-33.6 -12.1 L-33.6 -1.8 L-44.6 -1.6 Z" {...F} fill={OWL_STONE} strokeWidth={1.0} />
                    <path d="M-43.2 -7.6 L-39.1 -8 L-38.9 -4.9 M-37 -10.4 L-36.5 -5.6 M-43 -3.2 L-38.2 -3.2" {...L} strokeWidth={0.5} opacity={0.4} />
                    <path d="M-33.6 -16 L-22.6 -16.7 L-22.6 -2 L-33.6 -1.8 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={1.1} />
                    <path d="M-30.2 -13.6 L-23.8 -13.8 L-23.8 -2 L-30.2 -2 Z" {...F} fill={OWL_DOOR} strokeWidth={0.9} />
                    <path d="M-28.1 -13.6 L-28.1 -2 M-25.9 -13.6 L-25.9 -2 M-30.2 -10.7 L-23.8 -10.7 M-30.2 -4.9 L-23.8 -4.9" {...L} strokeWidth={0.5} opacity={0.4} />
                    <path d="M-30 -10.4 L-26.9 -10.4 M-30 -5.2 L-26.9 -5.2" {...L} strokeWidth={1.0} opacity={0.8} />
                    <path d="M20.9 -28 L25.2 -29.2 L32.2 -26.8 L32.2 -2.3 L20.9 -2.3 Z" {...F} fill={OWL_STONE} strokeWidth={1.1} />
                    <path d="M30.5 -26.5 L32.2 -26.8 L32.2 -2.3 L30.5 -2.3 Z" {...F} fill="color-mix(in srgb, var(--sc-accent) 26%, color-mix(in srgb, #3c5662 84%, var(--sc-near)))" strokeWidth={0.8} />
                    <path d="M22.6 -23.4 L25.9 -23.4 M26.4 -18.6 L29.5 -18.6 M22.3 -15 L25.2 -15 M26.2 -6.8 L29.8 -6.8 M22.3 -9 L22.3 -6.1" {...L} strokeWidth={0.5} opacity={0.4} />
                    <path d="M26.6 -12.8 L28.6 -12.8 L28.6 -8.8 L26.6 -8.8 Z" {...F} fill={OWL_TOWER_DARK} strokeWidth={0.9} />
                    <path d="M14.2 -40.9 L15.4 -40.9 L15.4 -31.8 L14.2 -31.8 Z" {...F} fill={OWL_WOOD} strokeWidth={0.9} />
                    <path d="M20.4 -38.5 L20.4 -33.7" {...L} strokeWidth={0.7} />
                    <path d="M18.8 -34.7 L20 -34.7 L20 -31.3 L18.8 -31.3 Z" {...F} fill={OWL_CHIME} strokeWidth={0.7} />
                    <path d="M20.3 -35.2 L21.5 -35.2 L21.5 -33 L20.3 -33 Z" {...F} fill={OWL_CHIME} strokeWidth={0.7} />
                    <path d="M25.2 -31.3 L28.6 -31.3 L28.1 -28.2 L25.7 -28.2 Z" {...F} fill={OWL_WOOD} strokeWidth={0.8} />
                    <ellipse cx={26.9} cy={-34.2} rx={1.2} ry={1.9} fill={OWL_TOWER_DARK} stroke="none" opacity={0.8} />
                    <ellipse cx={0} cy={-47.2} rx={18} ry={18} {...GLOW} opacity={0.18} />
                    <path d="M-22.8 0 L-22.8 -17.6 C-20.2 -21.7 -15.4 -25.6 -13.9 -34.2 C-13 -43.8 -11.8 -53.4 -6.7 -58 C-3.6 -60.8 1.4 -61.8 6 -60.6 C10.8 -59.2 13.9 -53.2 14.2 -46 C14.4 -39 15.6 -33 18.7 -28.2 C20.4 -26.8 21.8 -25.1 22.6 -22.2 L22.6 0 Z" {...F} fill={OWL_PLASTER} strokeWidth={1.4} />
                    <path d="M-20.2 -27 L-17 -27 M-12 -19.8 L-9.1 -19.8 M15.6 -24.6 L19.2 -24.6 M16.3 -18.6 L19.4 -18.6 M-15.6 -30.8 L-13.2 -30.8 M8.2 -18.6 L11.3 -18.6 M15.6 -33 L18 -33 M-19.2 -34.2 L-17 -34.2" {...L} strokeWidth={0.5} opacity={0.3} />
                    <path d="M-35 -17.4 C-27.1 -17.6 -19.7 -21.5 -16.6 -26.8 C-13.4 -32.5 -14.2 -43.8 -11.3 -52 C-9.1 -57.2 -4.1 -61.3 1.2 -61.8" stroke="color-mix(in srgb, var(--sc-line) 100%, var(--sc-line))" strokeWidth={3.3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M-35 -17.4 C-27.1 -17.6 -19.7 -21.5 -16.6 -26.8 C-13.4 -32.5 -14.2 -43.8 -11.3 -52 C-9.1 -57.2 -4.1 -61.3 1.2 -61.8" stroke={OWL_TRIM} strokeWidth={2.0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M1.2 -61.8 C7.4 -61.8 13.2 -56.8 14.2 -48.6 C14.6 -43.6 16.3 -40.7 21.1 -38.5" stroke="color-mix(in srgb, var(--sc-line) 100%, var(--sc-line))" strokeWidth={3.3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M1.2 -61.8 C7.4 -61.8 13.2 -56.8 14.2 -48.6 C14.6 -43.6 16.3 -40.7 21.1 -38.5" stroke={OWL_TRIM} strokeWidth={2.0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M13.2 -30.1 C17.3 -28.4 20.9 -25.1 22.8 -21.2" stroke="color-mix(in srgb, var(--sc-line) 100%, var(--sc-line))" strokeWidth={3.3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M13.2 -30.1 C17.3 -28.4 20.9 -25.1 22.8 -21.2" stroke={OWL_TRIM} strokeWidth={2.0} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M-35 -17.4 C-27.1 -17.4 -19.4 -21 -16.1 -27 L-13.7 -26.5 C-15.6 -19.3 -20.2 -14.8 -25.9 -14.3 L-34.6 -16 Z" {...F} fill={OWL_TRIM} strokeWidth={1.0} />
                    <path d="M-32.9 -16.4 C-28.8 -16.2 -24.5 -17.2 -21.1 -18.4" {...L} strokeWidth={0.9} opacity={0.8} />
                    <path d="M-32.6 -16.4 C-28.8 -16.2 -24.5 -16.9 -20.9 -18.1" stroke={OWL_PINK} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.8} />
                    <path d="M-33.8 -16.9 C-26.2 -17.2 -18.7 -20.8 -15.6 -26.3 C-12.7 -32 -13.2 -43.1 -10.3 -51.2 C-8.2 -56.8 -3.4 -60.6 1.2 -60.8" stroke={OWL_ROSE} strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.85} />
                    <path d="M1.2 -60.8 C7.2 -60.8 12.5 -56 13.2 -48.6 C13.7 -43.6 15.6 -40 20.2 -37.8" stroke={OWL_ROSE} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.8} />
                    <path d="M13.4 -28.9 C17.3 -27.5 20.4 -24.4 22.1 -20.8" stroke={OWL_ROSE} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.8} />
                    <path d="M-8.4 -58.2 L-7 -57" {...L} strokeWidth={0.6} opacity={0.6} />
                    <path d="M14.3 -49.1 C14.6 -43.8 16.3 -40.7 21.6 -38.3 L20.4 -36.8 C15.6 -39 12.5 -42.4 11.8 -46.7 Z" {...F} fill={OWL_TRIM} strokeWidth={1.0} />
                    <ellipse cx={0} cy={-47.2} rx={10.1} ry={10.1} {...F} fill={OWL_TRIM} strokeWidth={1.3} />
                    <ellipse cx={0} cy={-47.2} rx={8.4} ry={8.4} fill={OWL_LEAD} stroke="none" />
                    <path d="M-4.2 -52.3 L-2.5 -53.8 L-2.5 -55.2 L-2.7 -55.1 L-3 -55 L-3.2 -54.9 L-3.5 -54.8 L-3.7 -54.7 L-4 -54.6 L-4.2 -54.4 L-4.4 -54.3 L-4.7 -54.1 L-4.9 -54 L-5.1 -53.8 L-5.3 -53.7 L-5.5 -53.5 L-5.7 -53.4 L-4.2 -52.3 Z" fill={OWL_PANE_LIGHT} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-5.2 -51.5 L-4.9 -47.6 L-2.7 -48 L-2.5 -53.5 L-4.2 -52.3 L-5.2 -51.5 Z" fill={OWL_PALE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-6.8 -47.2 L-4.9 -47.6 L-5.2 -51.5 L-7.9 -50.1 L-8 -49.9 L-8 -49.6 L-8.1 -49.3 L-8.2 -49.1 L-8.2 -48.8 L-8.3 -48.5 L-8.3 -48.3 L-8.4 -48 L-8.4 -47.7 L-6.8 -47.2 Z" fill={OWL_PANE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-2.9 -40.4 L-2.5 -43.9 L-3 -47.7 L-6.8 -47.2 L-7.8 -44 L-7.8 -43.9 L-7.7 -43.7 L-7.5 -43.4 L-7.4 -43.2 L-7.3 -43 L-7.1 -42.7 L-7 -42.5 L-6.8 -42.3 L-6.7 -42 L-6.5 -41.8 L-6.3 -41.6 L-6.1 -41.4 L-5.9 -41.2 L-5.7 -41 L-5.5 -40.8 L-5.3 -40.7 L-5.1 -40.5 L-4.9 -40.3 L-4.7 -40.2 L-4.4 -40 L-4.2 -39.9 L-4.2 -39.9 L-2.9 -40.4 Z" fill={OWL_PANE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-0.5 -39.3 L-2.9 -40.4 L-3.3 -39.4 L-3.2 -39.4 L-3 -39.3 L-2.7 -39.2 L-2.4 -39.1 L-2.2 -39 L-1.9 -39 L-1.6 -38.9 L-1.4 -38.9 L-1.1 -38.8 L-0.8 -38.8 L-0.6 -38.8 L-0.5 -38.8 L-0.5 -39.3 Z" fill={OWL_PANE_LIGHT} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1.8 -53.5 L3.7 -54.7 L3.5 -54.8 L3.2 -54.9 L3 -55 L2.7 -55.1 L2.4 -55.2 L2.2 -55.3 L1.9 -55.3 L1.6 -55.4 L1.4 -55.5 L1.1 -55.5 L1 -55.5 L1.8 -53.5 Z" fill={OWL_PALE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1.8 -53.5 L3 -50.4 L6.5 -49.8 L7.2 -51.5 L7.1 -51.6 L7 -51.8 L6.8 -52.1 L6.7 -52.3 L6.5 -52.5 L6.3 -52.7 L6.1 -52.9 L5.9 -53.1 L5.7 -53.3 L5.5 -53.5 L5.3 -53.7 L5.1 -53.8 L4.9 -54 L4.7 -54.1 L4.4 -54.3 L4.2 -54.4 L4 -54.6 L3.7 -54.7 L3.7 -54.7 L1.8 -53.5 Z" fill={OWL_PANE_LIGHT} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3 -43.4 L5.8 -43.9 L6.3 -49.7 L3 -49.2 L3 -43.4 Z" fill={OWL_PALE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M6.3 -49.7 L5.8 -43.9 L7.6 -43.7 L7.7 -43.7 L7.8 -43.9 L7.9 -44.2 L8 -44.5 L8 -44.7 L8.1 -45 L8.2 -45.3 L8.2 -45.5 L8.3 -45.8 L8.3 -46.1 L8.4 -46.3 L8.4 -46.6 L8.4 -46.9 L8.4 -47.2 L8.4 -47.4 L8.4 -47.7 L8.4 -48 L8.3 -48.3 L8.3 -48.5 L8.2 -48.8 L8.2 -49.1 L8.1 -49.3 L8.1 -49.5 L6.3 -49.7 Z" fill={OWL_PANE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5.8 -43.9 L3 -43.4 L2 -41.2 L3.4 -40.2 L6 -41.3 L6.1 -41.4 L6.3 -41.6 L6.5 -41.8 L5.8 -43.9 Z" fill={OWL_PANE_LIGHT} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3.2 -40.4 L1.6 -40.4 L1.2 -38.9 L1.4 -38.9 L1.6 -38.9 L1.9 -39 L2.2 -39 L2.4 -39.1 L2.7 -39.2 L2.8 -39.3 L3.2 -40.4 Z" fill={OWL_PALE} stroke={OWL_LEAD} strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-0.2 -55.2 Q5.5 -47.2 -0.2 -39 Q-5.5 -47.2 -0.2 -55.2 Z" fill={OWL_LEAD} stroke={OWL_LEAD} strokeWidth={1.0} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-0.2 -55.2 Q4.6 -47.2 -0.2 -39 Q-4.6 -47.2 -0.2 -55.2 Z" fill={OWL_PINK} stroke={OWL_LEAD} strokeWidth={0.5} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M-0.3 -54.2 Q-2 -51 -1.6 -47.1 Q-0.9 -49.8 -0.3 -54.2 Z" fill="color-mix(in srgb, #f9c4ba 90%, var(--sc-snow))" stroke="none" opacity={0.85} />
                    <path d="M-11.2 -30.8 L-11.2 -34.5 Q-11.2 -35.4 -10.1 -35.4 Q-9 -35.4 -9 -34.5 L-9 -30.8 Z" {...F} fill={OWL_WINDOW} strokeWidth={0.9} />
                    <path d="M-10.1 -34.7 L-10.1 -30.8 M-11 -33 L-9.1 -33" {...L} strokeWidth={0.4} opacity={0.7} />
                    <path d="M4.8 -26 L4.8 -33 Q4.8 -34.4 6.5 -34.4 Q8.3 -34.4 8.3 -33 L8.3 -26 Z" {...F} fill="color-mix(in srgb, #f6c27a 90%, var(--scene-glow))" strokeWidth={1.0} />
                    <path d="M6.5 -34.2 L6.5 -26.3 M4.9 -30.8 L8.2 -30.8" {...L} strokeWidth={0.4} opacity={0.7} />
                    <ellipse cx={6.7} cy={-28.9} rx={0.6} ry={0.7} fill="color-mix(in srgb, #3f6a58 86%, var(--sc-door))" stroke="none" />
                    <path d="M8.4 -34.4 L8.4 -37.4 Q8.4 -38 9.2 -38 Q10.1 -38 10.1 -37.4 L10.1 -34.4 Z" {...F} fill={OWL_WINDOW} strokeWidth={0.7} />
                    <path d="M-19.8 -11.2 L-19.8 -18.6 Q-19.8 -19.8 -18.2 -19.8 Q-16.7 -19.8 -16.7 -18.6 L-16.7 -11.2 Z" {...F} fill={OWL_WINDOW} strokeWidth={0.9} />
                    <path d="M-18.2 -19.3 L-18.2 -11.4 M-19.7 -16.2 L-16.8 -16.2" {...L} strokeWidth={0.4} opacity={0.7} />
                    <path d="M-19.2 -11.9 Q-18.5 -14.3 -18 -11.9" stroke="color-mix(in srgb, var(--sc-alien) 60%, var(--sc-door))" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M16.3 -6.8 L16.3 -14.3 Q16.3 -15.5 17.8 -15.5 Q19.2 -15.5 19.2 -14.3 L19.2 -6.8 Z" {...F} fill={OWL_WINDOW} strokeWidth={0.9} />
                    <path d="M17.8 -15 L17.8 -7.1 M16.4 -11.9 L19.1 -11.9 M16.4 -9.5 L19.1 -9.5" {...L} strokeWidth={0.4} opacity={0.7} />
                    <path d="M-10.8 -16.2 C-10.1 -19.1 -4.6 -20.8 1.2 -20.8 C7 -20.8 11.5 -19.1 12 -16.2 L12 -1.8 L-10.8 -1.8 Z" {...F} fill={OWL_PORCH} strokeWidth={1.1} />
                    <path d="M-6.8 -9.2 L-6.8 -12.7 Q-6.8 -13.6 -5.8 -13.6 Q-4.8 -13.6 -4.8 -12.7 L-4.8 -9.2 Z" {...F} fill={OWL_WINDOW} strokeWidth={0.8} />
                    <path d="M-13.4 -16 C-13.2 -21.2 -6 -24.6 1.2 -24.6 C8.4 -24.6 14.6 -21.2 14.2 -16 L12.7 -15.7 C12.5 -18.8 7.7 -21.5 1.2 -21.5 C-4.8 -21.5 -11.3 -18.8 -12.2 -15.7 Z" {...F} fill={OWL_TRIM} strokeWidth={1.2} />
                    <path d="M-11.8 -16.2 C-10.8 -19.3 -4.6 -21 1.2 -21 C7.2 -21 12 -19.3 13 -16.2" stroke="color-mix(in srgb, #f3d6a4 90%, var(--scene-glow))" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.95} />
                    <path d="M-4.6 -23.6 L-3.4 -22" {...L} strokeWidth={0.6} opacity={0.6} />
                    <path d="M-11.3 -16.4 L-8.9 -16.4 L-9.1 0 L-11 0 Z" {...F} fill={OWL_WOOD} strokeWidth={1.0} />
                    <ellipse cx={-10.1} cy={-16.7} rx={1.1} ry={1.1} {...F} fill={OWL_WOOD} strokeWidth={0.8} />
                    <path d="M-10.4 -15 L-10.4 -1.2" {...L} strokeWidth={0.4} opacity={0.35} />
                    <path d="M9.8 -16.4 L12.2 -16.4 L12 0 L10.1 0 Z" {...F} fill={OWL_WOOD} strokeWidth={1.0} />
                    <ellipse cx={11} cy={-16.7} rx={1.1} ry={1.1} {...F} fill={OWL_WOOD} strokeWidth={0.8} />
                    <path d="M10.7 -15 L10.7 -1.2" {...L} strokeWidth={0.4} opacity={0.35} />
                    <path d="M0.2 -21.5 L0.2 -20.3" {...L} strokeWidth={0.7} />
                    <ellipse cx={0.2} cy={-18.6} rx={4.1} ry={4.1} {...GLOW} opacity={0.2} />
                    <path d="M-0.8 -18.1 L1.3 -18.1 L1.2 -15.7 L-0.7 -15.7 Z" {...F} fill="var(--scene-glow)" strokeWidth={0.9} />
                    <path d="M-1.2 -18.1 L0.2 -19.6 L1.7 -18.1 Z" {...F} fill={OWL_TRIM} strokeWidth={0.8} />
                    <path d="M-4.8 0 L-4.8 -11.6 Q-4.8 -16.9 0.2 -16.9 Q5.3 -16.9 5.3 -11.6 L5.3 0 Z" {...F} fill={OWL_STONE_DARK} strokeWidth={1.2} />
                    <path d="M-3.4 0 L-3.4 -12.6 Q-3.4 -15.5 0.2 -15.5 Q3.8 -15.5 3.8 -12.6 L3.8 0 Z" {...F} fill={OWL_DOOR} strokeWidth={1.2} />
                    <path d="M-1.6 -14.3 L-1.6 -0.8 M0.2 -15.4 L0.2 -0.8 M2 -14.3 L2 -0.8" {...L} strokeWidth={0.45} opacity={0.4} />
                    <path d="M0.2 -9.5 C-0.9 -10.3 -0.2 -11.1 0.2 -10.5 C0.7 -11.1 1.4 -10.3 0.2 -9.5 Z" {...F} fill="color-mix(in srgb, #f2c36a 90%, var(--scene-glow))" strokeWidth={0.7} />
                    <path d="M-3.1 -2.5 L3.6 -2.5 L3.6 0 L-3.1 0 Z" {...F} fill={OWL_GOLD} strokeWidth={0.9} />
                    <path d="M-22.8 -4.4 L-10.8 -4.4 L-10.8 0 L-22.8 0 Z" {...F} fill={OWL_STONE} strokeWidth={1.0} />
                    <path d="M12.2 -4.4 L22.6 -4.4 L22.6 0 L12.2 0 Z" {...F} fill={OWL_STONE} strokeWidth={1.0} />
                    <path d="M-22.8 -6.8 L-10.8 -6.8 L-10.8 -4.4 L-22.8 -4.4 Z" {...F} fill={OWL_WOOD} strokeWidth={0.9} />
                    <path d="M12.2 -6.8 L22.6 -6.8 L22.6 -4.4 L12.2 -4.4 Z" {...F} fill={OWL_WOOD} strokeWidth={0.9} />
                    <path d="M-20.2 -4.4 L-20.2 0 M-15.6 -4.4 L-15.6 0 M15.1 -4.4 L15.1 0 M19.2 -4.4 L19.2 0 M-22.8 -2.3 L-10.8 -2.3 M12.2 -2.3 L22.6 -2.3" {...L} strokeWidth={0.45} opacity={0.35} />
                    <path d="M21.8 -3.7 L26.4 -3.7 L25.9 -0.1 L22.3 -0.1 Z" {...F} fill={OWL_WOOD} strokeWidth={0.8} />
                    <ellipse cx={22.8} cy={-4.9} rx={0.7} ry={0.7} fill="color-mix(in srgb, #e0364f 80%, var(--sc-accent))" stroke="none" />
                    <ellipse cx={24.2} cy={-5.6} rx={0.7} ry={0.7} fill="color-mix(in srgb, #e0364f 80%, var(--sc-accent))" stroke="none" />
                    <ellipse cx={25.7} cy={-4.7} rx={0.7} ry={0.7} fill="color-mix(in srgb, #e0364f 80%, var(--sc-accent))" stroke="none" />
                    <path d="M23 -4 Q23.3 -4.9 22.8 -4.9 M24.5 -4 L24.5 -5.4 M25.7 -4 Q25.9 -4.7 25.7 -4.7" stroke="color-mix(in srgb, var(--sc-alien) 50%, var(--sc-door))" strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M-16.8 -85.3 L-15.1 -85.3 L-15.4 -83.9 L-16.6 -83.9 Z" {...F} fill={OWL_WOOD} strokeWidth={0.5} />
                    <path d="M-16 -85.3 L-16.1 -87 M-16 -85.3 L-15.4 -86.8" stroke={OWL_GOLD} strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </P>
        )
}
