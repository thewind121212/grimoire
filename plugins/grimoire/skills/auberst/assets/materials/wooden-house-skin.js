// Example from a finished wooden house. Copy it into the scene and change ids, colours and rooms.
// What the house is made of: one recipe per kind of surface for src/layers.js, and the rooms that are photographed for reflections. Lengths in cm
const wood = { photo: 'hinoki', keep: 0.72, relief: 1, vary: 0.5, cloud: 0.1, dust: 0, scratch: 0.04, hands: 0.06, dirt: 0.25, tone: 0.2 }
// posts, rafters and window frames are solid timber, not boards
const POST = { photo: 'oak', scale: 0.7, tint: '#cba685', keep: 0.6, rough: 0.6, vary: 0.4, relief: 0.8, cloud: 0.12, dust: 0, scratch: 0.05, dirt: 0.2, tone: 0 }
/** walls that are mostly window: posts with rails lying across them */
export const FRAMES = { 'w-gable': 'gable', 'w-front-wing': 'frame', 'w-entry': 'frame' }
export const SKIN = {
  cedar: { ...wood, tint: '#cba88c', rough: 0.6, board: [12, 0.3, 0.6, 0] },
  leaf: { ...wood, tint: '#cfac92', rough: 0.55, board: [12, 0.2, 0.5, 0], hands: 0.3 },
  roof: { ...wood, tint: '#c39a75', rough: 0.68, board: [18, 0.25, 0.5, 0] },
  post: POST,
  frame: { ...POST, rails: [260, 289, 900, 901] }, gable: { ...POST, rails: [260, 289, 425, 449] },
  wood: { photo: 'oak', tint: '#b89570', keep: 0.75, rough: 0.46, vary: 0.45, relief: 0.8, board: [15, 0.12, 0.3, 190], cloud: 0.12, dust: 0.12, scratch: 0.14, polish: 0.1, dirt: 0.35, tone: 0.22 },
  dark: { photo: 'oak', scale: 0.8, tint: '#6b4a35', keep: 0.7, rough: 0.42, vary: 0.4, relief: 0.6, cloud: 0.15, dust: 0.08, scratch: 0.14, hands: 0.2, dirt: 0.2, tone: 0 },
  deck: { ...wood, tint: '#a08467', rough: 0.78, board: [11, 0.7, 0.7, 360], dust: 0.2, tone: 0.24, dirt: 0.4 },
  // the user wants the walls plain and matt like paper: the marks of the trowel are only felt
  plaster: { photo: 'trowel', tint: '#cbc8c0', keep: 0.13, rough: 0.94, vary: 0.15, relief: 0.3, cloud: 0.07, dust: 0, scratch: 0, dirt: 0.16 },
  ceiling: { photo: 'trowel', tint: '#c2bfb8', keep: 0.17, rough: 0.95, vary: 0.15, relief: 0.35, cloud: 0.08, dust: 0, scratch: 0, dirt: 0.12 },
  plain: { photo: 'trowel', scale: 2, tint: '#9d9d9a', keep: 0.2, rough: 0.24, vary: 0.3, relief: 0.05, cloud: 0.22, dust: 0.2, scratch: 0.14, polish: 0.1, dirt: 0.4 },
  dense: { photo: 'trowel', scale: 1.6, tint: '#a6a7a4', keep: 0.32, rough: 0.42, vary: 0.4, relief: 0.2, cloud: 0.18, dust: 0.12, scratch: 0.1, polish: 0.06, dirt: 0.35 },
  tile: { photo: 'trowel', scale: 0.9, tint: '#b6b8b5', keep: 0.3, rough: 0.32, vary: 0.3, relief: 0.05, tile: [40, 40, 0.35, 0.25], cloud: 0.1, dust: 0.12, scratch: 0.1, polish: 0.08, dirt: 0.35, tone: 0.09 },
  mat: { photo: 'tatami', tint: '#b9b48c', keep: 0.95, rough: 0.78, vary: 0.5, relief: 1.2, cloud: 0.1, dust: 0, scratch: 0, polish: 0.05, dirt: 0.2, tone: 0.08, mats: (H) => { const P = H.floors.find((f) => f.hatch === 'mat').points, X = P.map((p) => p[0]), Y = P.map((p) => -p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)] } },
  steel: { tint: '#2b2e31', metal: 0.2, rough: 0.5, cloud: 0.1, dust: 0.12, scratch: 0.12, hands: 0.25, dirt: 0.2 },
  fabric: { photo: 'linen', tint: '#4b4f52', keep: 0.8, rough: 0.95, vary: 0.2, relief: 1, cloud: 0.1, dust: 0.05, scratch: 0, dirt: 0 },
  grass: { photo: 'grass', tint: '#7f8f68', keep: 0.75, rough: 1, vary: 0.2, relief: 1, cloud: 0.35, dust: 0, scratch: 0, dirt: 0 },
}
export const SCANS = ['hinoki', 'oak', 'trowel', 'tatami', 'linen', 'grass']
const inside = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }
export function ROOMS(H) { const T = Math.PI / 9, of = (id, floors, turn, top, eye) => { const F = H.floors.filter((f) => floors.includes(f.id)), c = Math.cos(turn), s = Math.sin(turn), P = F.flatMap((f) => f.points), y = Math.min(...F.map((f) => f.y)), X = P.map(([x, z]) => x * c + z * s), Z = P.map(([x, z]) => -x * s + z * c), lo = [Math.min(...X), y, Math.min(...Z)], hi = [Math.max(...X), top, Math.max(...Z)], mx = (lo[0] + hi[0]) / 2, mz = (lo[2] + hi[2]) / 2
    return { id, floors, turn, lo, hi, eye: eye ?? [mx * c - mz * s, y + 130, mx * s + mz * c], has: (x, z, h) => h > y - 60 && h < top + 40 && F.some((f) => inside(x, z, f.points)) } }
  return [of('hall', ['kitchen', 'dining', 'planter', 'cabinet'], T, 430, [-330, 150, -190]), of('living', ['living', 'living-bench'], 0, 239, [110, 95, 200]), of('stairs', ['stair-hall'], 0, 239), of('tatami', ['tatami'], 0, 239), of('bath', ['bath'], 0, 239), of('wash', ['washroom', 'washer', 'corridor'], 0, 239, [560, 130, 40]), of('upper', ['landing', 'corridor-up'], 0, 560, [170, 420, 0]), of('terrace', ['terrace', 'porch'], T, 1200, [-560, 140, 60])] }
