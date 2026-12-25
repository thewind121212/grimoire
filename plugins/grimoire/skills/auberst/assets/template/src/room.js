// middle and reach of the room, from the fixed pieces
export function room(plan) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const b of plan.bounds ? [] : plan.boxes) if (!b.outside) for (const [i, a, z] of [[0, b.at[0] - b.size[0] / 2, b.at[0] + b.size[0] / 2], [1, b.at[1], b.at[1] + b.size[1]], [2, b.at[2] - b.size[2] / 2, b.at[2] + b.size[2] / 2]]) { lo[i] = Math.min(lo[i], a); hi[i] = Math.max(hi[i], z) } if (plan.bounds) return plan.bounds
  return { middle: lo.map((v, i) => (v + hi[i]) / 2), reach: Math.hypot(...lo.map((v, i) => (hi[i] - v) / 2)) } }
