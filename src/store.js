import { create } from 'zustand'

export const scroll = { p: 0 }      // 0 = hero (top view) .. 1 = arena stage (angled view). Read by the camera every frame.

const zone = (s) => {
  const [x, , z] = s.center, ns = z < 0 ? 'North' : 'South', ew = x < 0 ? 'West' : 'East'
  if (s.kind === 'court') return `${ns} sideline`
  if (s.kind === 'center') return `${ns} Center`
  if (s.kind === 'end') return `${ew} End`
  if (s.kind === 'corner') return `${ns}-${ew} Corner`
  return `${ns} Side · ${ew}`
}

function build(seatsJson, secJson) {
  const agg = {}
  for (const s of seatsJson.seats) {
    const o = (agg[s.section] ??= { free: 0, min: Infinity })
    if (s.status === 'available') { o.free++; o.min = Math.min(o.min, s.price) }
  }
  const sections = secJson.sections.map((s) => ({ ...s, zone: zone(s), free: agg[s.id]?.free ?? 0, minPrice: Number.isFinite(agg[s.id]?.min) ? agg[s.id].min : null }))
  return { seats: seatsJson.seats, sections, currency: seatsJson.meta.currency, seat: seatsJson.meta.seat }
}

const LOOK0 = { yaw: 0, pitch: 0 }

export const useArena = create((set, get) => ({
  data: null, section: null, hover: null,
  seat: null, hoverSeat: null, seatSide: 'right',      // seat = index into data.seats; seatSide = side of the screen the card goes on
  preview: false, look: LOOK0,                         // preview = camera sits in the seat; look = how far the user turned their head (radians)
  load: async () => {
    if (get().data) return
    const [seats, secs] = await Promise.all(['/data/seats.json', '/data/sections.json'].map((u) => fetch(u).then((r) => r.json())))
    set({ data: build(seats, secs) })
  },
  select: (id) => set({ section: id, hover: null, seat: null, hoverSeat: null, preview: false, look: LOOK0 }),
  // Back: preview -> seat card -> seats -> all columns
  clear: () => set((s) => (s.preview ? { preview: false, look: LOOK0 } : s.seat !== null ? { seat: null } : { section: null, hoverSeat: null })),
  setHover: (id) => set({ hover: id }),
  setHoverSeat: (i) => set({ hoverSeat: i }),
  pickSeat: (i, side) => set({ seat: i, seatSide: side, hoverSeat: null, preview: false, look: LOOK0 }),
  startPreview: () => set({ preview: true, look: LOOK0 }),
  setLook: (yaw, pitch) => set({ look: { yaw, pitch } }),
}))