import { useArena } from '../store.js'

const money = (n, cur) => new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n)
function tag(s) {
  if (s.free === 0) return ['Sold out', 'border-rose-300/40 bg-rose-400/10 text-rose-300']
  if (s.free / s.seats < 0.2) return ['Few left', 'border-amber-300/40 bg-amber-400/10 text-amber-300']
  return ['Available', 'border-emerald-300/40 bg-emerald-400/10 text-emerald-300']
}

export default function Columns() {
  const open = useArena((s) => s.section) !== null
  const data = useArena((s) => s.data), select = useArena((s) => s.select), setHover = useArena((s) => s.setHover)
  return (
    <section id="arena" className="relative min-h-svh">
      <div className={`edge-blur pointer-events-none absolute inset-0 transition-opacity duration-500 ${open ? 'opacity-0' : ''}`} aria-hidden="true" />
      <div inert={open} className={`relative z-10 mx-auto w-full max-w-[1760px] px-5 pb-24 pt-[50svh] transition-opacity duration-500 sm:px-8 lg:px-[5vw] lg:pb-14 lg:pt-24 ${open ? 'pointer-events-none opacity-0' : ''}`}>
        <div className="lg:max-w-[580px] xl:max-w-[640px]">
          <p className="text-xs font-medium tracking-[0.3em] text-cyan-300">STEP 1</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl [text-shadow:0_2px_20px_rgba(0,0,0,.6)]">Choose your column</h2>
          <p className="mt-2 max-w-md text-sm text-white/70 sm:text-base">Pick a column and the camera flies to its seats.</p>

          <ul className="mt-5 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 xl:grid-cols-3 xl:gap-3">
            {(data?.sections ?? Array.from({ length: 14 })).map((s, i) => (
              <li key={s?.id ?? i}>
                {s ? (
                  <button type="button" onClick={() => select(s.id)} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s.id)} onBlur={() => setHover(null)}
                    disabled={s.free === 0} className="card-glass group w-full rounded-2xl p-3 text-left disabled:opacity-50 sm:p-3.5">
                    <div className="flex flex-col items-start gap-1 sm:flex-row sm:justify-between sm:gap-2">
                      <span className="whitespace-nowrap text-[15px] font-semibold sm:text-base">{s.label}</span>
                      <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium sm:text-[11px] ${tag(s)[1]}`}>{tag(s)[0]}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-white/60">{s.zone}{s.premium ? ' · Premium' : ''}</p>
                    <div className="mt-2.5 flex items-end justify-between text-xs text-white/60">
                      <span>{s.minPrice ? <>From <b className="text-sm font-semibold text-white">{money(s.minPrice, data.currency)}</b></> : '—'}</span>
                      <span className="whitespace-nowrap">{s.free}/{s.seats} free</span>
                    </div>
                  </button>
                ) : <div className="card-glass h-[92px] animate-pulse rounded-2xl" />}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
