import { useEffect, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'

const links = [
  { id: 'home', label: 'Home' },
  { id: 'arena', label: 'Arena' },
  { id: 'how', label: 'How it works' },
  { id: 'contact', label: 'Contact' },
]

function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.map((id) => document.getElementById(id)).filter(Boolean).forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])   // eslint-disable-line
  return active
}

function BookButton({ className = '', onClick }) {
  return (
    <a href="#arena" onClick={onClick}
      className={`group inline-flex items-center gap-2 rounded-full border border-cyan-300/60 bg-cyan-300/5 px-6 py-2.5 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(34,211,238,.18)] transition hover:bg-cyan-300/15 hover:shadow-[0_0_34px_rgba(34,211,238,.38)] ${className}`}>
      Book Now <ArrowRight className="h-4 w-4 text-cyan-300 transition group-hover:translate-x-0.5" />
    </a>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useScrollSpy(links.map((l) => l.id))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    const onResize = () => window.innerWidth >= 1024 && setOpen(false)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize) }
  }, [])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'border-b border-cyan-300/10 bg-ink/75 backdrop-blur-xl' : 'border-b border-transparent'}`}>
      <nav aria-label="Main" className="mx-auto flex h-[68px] max-w-[1760px] items-center justify-between px-5 sm:h-[84px] sm:px-8 lg:px-[5vw]">
        <a href="#home" className="flex items-center gap-3" aria-label="Fusion Court home">
          <img src="/brand/logo.webp" alt="" className="h-9 w-9 sm:h-10 sm:w-10" />
          <span className="whitespace-nowrap text-lg font-semibold tracking-tight sm:text-[22px]">Fusion Court</span>
        </a>

        <ul className="hidden items-center gap-10 lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} aria-current={active === l.id ? 'page' : undefined}
                className={`relative py-2 text-[15px] font-medium transition-colors ${active === l.id ? 'text-cyan-300' : 'text-white/85 hover:text-white'}`}>
                {l.label}
                {active === l.id && <span className="absolute inset-x-0 -bottom-2 h-0.5 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]" />}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden lg:block"><BookButton /></div>

        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-11 w-11 place-items-center rounded-full border border-cyan-300/40 text-white lg:hidden">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="reveal lg:hidden" style={{ animation: 'rise .35s ease forwards' }}>
          <ul className="mx-auto flex max-w-[1760px] flex-col gap-1 px-5 pb-6 pt-2 sm:px-8">
            {links.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} onClick={() => setOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-base font-medium ${active === l.id ? 'bg-cyan-300/10 text-cyan-300' : 'text-white/85'}`}>{l.label}</a>
              </li>
            ))}
            <li className="pt-3"><BookButton className="w-full justify-center" onClick={() => setOpen(false)} /></li>
          </ul>
        </div>
      )}
    </header>
  )
}
