import { ArrowLeft, Eye, Ticket } from 'lucide-react'
import { useArena } from '../store.js'

const money = (n, cur) => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n)

export default function SeatCard() {
  const idx = useArena((s) => s.seat), side = useArena((s) => s.seatSide), data = useArena((s) => s.data), clear = useArena((s) => s.clear)
  const preview = useArena((s) => s.preview), startPreview = useArena((s) => s.startPreview)
  const s = idx !== null && data?.seats[idx]
  if (!s || preview) return null
  const sec = data.sections.find((x) => x.id === s.section)
  const free = s.status === 'available'
  const tag = free ? ['Available', 'border-emerald-300/40 bg-emerald-400/10 text-emerald-300'] : ['Booked', 'border-rose-300/40 bg-rose-400/10 text-rose-300']
  const pos = side === 'left' ? 'sm:left-6 lg:left-[5vw]' : 'sm:right-6 lg:right-[5vw]'

  return (
    <div className={`pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:w-[330px] sm:-translate-y-1/2 ${pos}`}>
      <div key={idx} data-ui className="glass reveal pointer-events-auto rounded-2xl p-4 sm:p-5" style={{ animation: 'rise .45s ease forwards' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] tracking-[0.3em] text-cyan-300">SELECTED SEAT</p>
            <p className="mt-1 text-lg font-semibold leading-tight">{sec?.label} · Row {s.row} · Seat {s.num}</p>
            <p className="mt-0.5 text-xs text-white/60">{sec?.zone}{sec?.premium ? ' · Premium' : ''}</p>
          </div>
          <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${tag[1]}`}>{tag[0]}</span>
        </div>

        <div className="mt-4 flex items-end justify-between">
          <span className="text-xs text-white/60">Price</span>
          <span className="text-2xl font-semibold">{money(s.price, data.currency)}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={startPreview} className="inline-flex items-center justify-center gap-2 rounded-full border border-cyan-300/50 px-3 py-2.5 text-sm font-medium transition hover:bg-cyan-300/15">
            <Eye className="h-4 w-4 text-cyan-300" /> Preview
          </button>
          <button type="button" disabled={!free} className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-3 py-2.5 text-sm font-semibold text-[#04090f] transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40">
            <Ticket className="h-4 w-4" /> Book
          </button>
        </div>

        <button type="button" onClick={clear} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to seats
        </button>
      </div>
    </div>
  )
}