import { ArrowRight, Eye, LayoutGrid, Play, Ticket } from 'lucide-react'
import { BallIcon, MouseIcon } from './Icons.jsx'

const stats = [
  { icon: Ticket, value: '1,272', label: 'Seats' },
  { icon: LayoutGrid, value: '12', label: 'Sections' },
  { icon: Eye, value: '3D', label: 'Seat Preview' },
]
const rv = (ms) => ({ '--d': `${ms}ms` })

export default function Hero() {
  return (
    <section id="home" className="relative flex min-h-svh flex-col">
      <div className="frost pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-scrim pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1760px] flex-1 flex-col justify-end px-5 pb-16 pt-[30svh] sm:px-8 sm:pb-28 sm:pt-[34svh] lg:justify-center lg:px-[5vw] lg:pb-24 lg:pt-32 [@media(max-height:520px)]:justify-center [@media(max-height:520px)]:pb-16 [@media(max-height:520px)]:pt-24">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_clamp(220px,16vw,270px)] lg:gap-10">
          <div className="max-w-[40rem]">
            <p className="reveal inline-flex [@media(max-height:700px)]:hidden items-center gap-2.5 rounded-full border border-cyan-300/40 bg-cyan-300/5 py-1.5 pl-2 pr-4 text-[13px] font-medium text-white/90 sm:text-sm" style={rv(100)}>
              <span className="grid h-7 w-7 place-items-center rounded-full border border-cyan-300/40 text-cyan-300"><BallIcon className="h-4 w-4" /></span>
              Premium Basketball Arena
            </p>

            <h1 className="mt-4 text-[clamp(2.6rem,8.6vw,3.6rem)] font-extrabold italic leading-[0.98] tracking-tight sm:text-[clamp(3.4rem,8vw,5.2rem)] lg:mt-7 lg:text-[clamp(3.6rem,5.6vw,5.6rem)] [@media(max-height:520px)]:text-[2.4rem]!">
              <span className="reveal block bg-gradient-to-b from-white to-zinc-400 bg-clip-text pr-2 text-transparent" style={rv(220)}>Pick. Preview.</span>
              <span className="reveal block bg-gradient-to-r from-[#00f0ff] to-[#0ab4ff] bg-clip-text pr-2 text-transparent drop-shadow-[0_0_28px_rgba(0,229,255,.35)]" style={rv(340)}>Book.</span>
            </h1>

            <div className="reveal mt-4 h-0.5 w-24 rounded-full bg-gradient-to-r from-cyan-300 to-transparent lg:mt-7" style={rv(430)} />

            <p className="reveal [@media(max-height:520px)]:hidden mt-4 max-w-[30rem] text-[15px] leading-relaxed text-white/75 sm:text-lg" style={rv(500)}>
              Walk through the arena in 3D, preview the view from your exact seat and book it in seconds.
            </p>

            <div className="reveal mt-6 flex flex-wrap items-center gap-x-4 gap-y-4 sm:gap-x-6 lg:mt-9" style={rv(620)}>
              <a href="#arena" className="group inline-flex items-center gap-4 rounded-full bg-gradient-to-r from-[#00e5ff] to-[#0aa7e8] py-1.5 pl-5 pr-1.5 text-[14.5px] font-semibold text-[#03141b] shadow-[0_0_34px_rgba(0,229,255,.4)] transition hover:shadow-[0_0_48px_rgba(0,229,255,.6)] sm:py-2 sm:pl-7 sm:pr-2 sm:text-[17px]">
                Explore Arena
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#06202b] sm:h-11 sm:w-11 text-cyan-300 transition group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" /></span>
              </a>
              <a href="#how" aria-label="How it works" className="group inline-flex items-center gap-2.5 text-sm font-medium text-white/90 sm:gap-3 sm:text-[15px]">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-white/25 sm:h-12 sm:w-12 transition group-hover:border-cyan-300 group-hover:text-cyan-300"><Play className="h-4 w-4 fill-current" /></span>
                <span className="max-[380px]:hidden">How it works</span>
              </a>
            </div>
          </div>

          <aside className="glass reveal [@media(max-height:520px)]:hidden w-full max-w-md rounded-3xl lg:max-w-none" style={rv(760)} aria-label="Arena at a glance">
            <ul className="grid grid-cols-3 divide-x divide-cyan-300/15 lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
              {stats.map(({ icon: Icon, value, label }) => (
                <li key={label} className="flex flex-col items-center gap-2 px-2 py-3 text-center lg:flex-row lg:gap-5 lg:px-7 lg:py-6 lg:text-left">
                  <Icon className="h-7 w-7 shrink-0 text-cyan-300 lg:h-9 lg:w-9" strokeWidth={1.4} />
                  <div>
                    <p className="text-xl font-semibold leading-none lg:text-2xl">{value}</p>
                    <p className="mt-1 text-[11px] text-white/65 sm:text-xs lg:text-sm">{label}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex w-full max-w-[1760px] items-end justify-between px-5 pb-6 sm:px-8 sm:pb-8 lg:px-[5vw]">
        <a href="#arena" className="reveal flex items-center gap-4 text-white/70 transition hover:text-white" style={rv(900)} aria-label="Scroll down">
          <span className="hidden h-10 w-px bg-cyan-300/70 sm:block" />
          <MouseIcon className="h-8 w-5" />
          <span className="hidden text-xs tracking-[0.3em] sm:block">SCROLL DOWN</span>
        </a>
        <p className="reveal hidden items-center gap-4 text-xs tracking-[0.22em] text-white/70 md:flex" style={rv(900)}>
          <span className="h-px w-16 bg-cyan-300/80" />
          BASKETBALL <span className="text-cyan-300">•</span> PASSION <span className="text-cyan-300">•</span> EXCELLENCE
        </p>
      </div>
    </section>
  )
}
