import { useRef } from 'react'
import { ArrowLeft, Move, Ticket } from 'lucide-react'
import { useArena } from '../store.js'

const money = (n, cur) => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const YAW = 1.2, UP = 0.25, DOWN = 0.3          // look limits in radians (about 70° sideways, 14° up, 17° down)

export default function PreviewHud() {
  const on = useArena((s) => s.preview), idx = useArena((s) => s.seat), data = useArena((s) => s.data), clear = useArena((s) => s.clear)
  const drag = useRef(null)
  const s = on && idx !== null && data?.seats[idx]
  if (!s) return null
  const sec = data.sections.find((x) => x.id === s.section)
  const free = s.status === 'available'

  const down = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return          // left button only
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    const k = 1.3 / window.innerHeight                                // about 1:1 with the picture under the finger
    const { look, setLook } = useArena.getState()
    setLook(clamp(look.yaw + (e.clientX - d.x) * k, -YAW, YAW), clamp(look.pitch + (e.clientY - d.y) * k, -DOWN, UP))
    d.x = e.clientX; d.y = e.clientY
  }
  const up = (e) => {
    drag.current = null
    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* already released */ }
  }

  return (
    <>
      {/* full-screen drag surface: the only way to move the camera, and only inside the limits above */}
      <div data-ui className="fixed inset-0 z-30 cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />

      <div className="pointer-events-none fixed inset-x-0 top-[5.25rem] z-40 flex justify-center px-3">
        <p className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-white/80">
          <Move className="h-3.5 w-3.5 text-cyan-300" /> Hold and drag to look around
        </p>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4">
        <div data-ui className="glass pointer-events-auto mx-auto flex w-full max-w-2xl flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5 sm:pl-5">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.3em] text-cyan-300">SEAT PREVIEW</p>
            <p className="text-[15px] font-semibold leading-tight sm:text-base">{sec?.label} · Row {s.row} · Seat {s.num}</p>
            <p className="mt-0.5 text-xs text-white/60">{money(s.price, data.currency)} · {free ? 'Available' : 'Booked'}</p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-2.5">
            <button type="button" onClick={clear} className="inline-flex items-center justify-center gap-2 rounded-full border border-cyan-300/50 px-4 py-2.5 text-sm font-medium transition hover:bg-cyan-300/15">
              <ArrowLeft className="h-4 w-4 text-cyan-300" /> Back
            </button>
            <button type="button" disabled={!free} className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-[#04090f] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40">
              <Ticket className="h-4 w-4" /> Book
            </button>
          </div>
        </div>
      </div>
    </>
  )
}