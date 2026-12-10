import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Eye, LayoutGrid, MousePointerClick, Ticket } from 'lucide-react'

const STEPS = [
  { icon: LayoutGrid, title: 'Pick a column', text: 'Choose from 12 sections and courtside. The camera flies straight to its seats.' },
  { icon: MousePointerClick, title: 'Choose a seat', text: 'Hover to highlight, click to see the price, details and availability.' },
  { icon: Eye, title: 'Preview the view', text: 'Sit in the seat in 3D and look around to see exactly what you will get.' },
  { icon: Ticket, title: 'Book it', text: 'Happy with the view? Confirm your seat in one tap.' },
]
const STATS = [['1,272', 'Seats'], ['12', 'Sections'], ['3D', 'Seat Preview']]

function useInView() {                       // fades content in once, when it first scrolls into view
  const ref = useRef(null), [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

export default function HowItWorks() {
  const [ref, seen] = useInView()
  const fade = (i) => ({
    className: `transition duration-700 ease-out motion-reduce:transition-none ${seen ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'}`,
    style: { transitionDelay: `${i * 110}ms` },
  })
  return (
    <section id="how" ref={ref} className="relative z-10 overflow-hidden bg-ink px-5 py-20 sm:px-8 lg:px-[5vw] lg:py-28">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[1200px]">
        <div {...fade(0)} className={`mx-auto max-w-2xl text-center ${fade(0).className}`}>
          <p className="text-xs font-medium tracking-[0.3em] text-cyan-300">HOW IT WORKS</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">Pick. Preview. Book.</h2>
          <p className="mt-4 text-sm text-white/60 sm:text-base">See your exact seat and view in 3D before you spend a rupee. Four simple steps from the arena map to your ticket.</p>
        </div>

        <ol className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-6">
          <div className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-cyan-300/10 via-cyan-300/40 to-cyan-300/10 lg:block" aria-hidden="true" />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} {...fade(i + 1)} className={`relative flex flex-col items-center text-center ${fade(i + 1).className}`}>
              <div className="relative grid h-16 w-16 place-items-center rounded-2xl border border-cyan-300/40 bg-ink shadow-[0_0_30px_rgba(34,211,238,.12)]">
                <Icon className="h-7 w-7 text-cyan-300" strokeWidth={1.75} />
                <span className="absolute -right-2.5 -top-2.5 grid h-6 w-6 place-items-center rounded-full bg-cyan-300 text-[11px] font-semibold text-[#04090f]">{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 max-w-[17rem] text-sm leading-relaxed text-white/60">{text}</p>
            </li>
          ))}
        </ol>

        <div {...fade(6)} className={`mt-16 flex flex-col items-center gap-6 rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-[rgba(14,40,52,.55)] to-[rgba(6,20,28,.4)] p-6 sm:p-8 lg:mt-24 lg:flex-row lg:justify-between lg:px-12 ${fade(6).className}`}>
          <dl className="grid w-full grid-cols-3 gap-4 text-center lg:w-auto lg:gap-14">
            {STATS.map(([n, l]) => (
              <div key={l}>
                <dt className="text-2xl font-semibold text-cyan-300 sm:text-3xl">{n}</dt>
                <dd className="mt-1 text-[11px] tracking-wide text-white/60 sm:text-xs">{l}</dd>
              </div>
            ))}
          </dl>
          <a href="#arena" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-cyan-300 px-7 py-3 text-sm font-semibold text-[#04090f] transition hover:bg-cyan-200">
            Book Now <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}