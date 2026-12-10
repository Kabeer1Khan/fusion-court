import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useArena } from '../store.js'

export default function SectionHud() {
  const id = useArena((s) => s.section), data = useArena((s) => s.data), clear = useArena((s) => s.clear), seat = useArena((s) => s.seat)
  useEffect(() => {
    if (!id) return
    const onKey = (e) => e.key === 'Escape' && clear()
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [id, clear])
  const s = id && data?.sections.find((x) => x.id === id)
  if (!s || seat !== null) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4">
      <div data-ui className="glass reveal pointer-events-auto mx-auto flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl p-2.5 pl-4 sm:p-3 sm:pl-5" style={{ animation: 'rise .5s ease forwards' }}>
        <div className="min-w-0">
          <p className="hidden text-[10px] tracking-[0.3em] text-cyan-300 sm:block">NOW VIEWING</p>
          <p className="text-[15px] font-semibold leading-tight sm:text-base">{s.label}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-white/60 sm:text-xs">{s.zone} · {s.free}/{s.seats} free</p>
          <p className="mt-0.5 text-[11px] text-cyan-300/80 sm:text-xs">Tap or click a seat to select it</p>
        </div>
        <button type="button" onClick={clear} aria-label="Back to all columns" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-cyan-300/50 px-3.5 py-2.5 text-sm font-medium transition hover:bg-cyan-300/15 sm:px-4">
          <ArrowLeft className="h-4 w-4 text-cyan-300" /> <span className="sm:hidden">Back</span><span className="hidden sm:inline">All columns</span>
        </button>
      </div>
    </div>
  )
}