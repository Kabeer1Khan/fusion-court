import { ArrowUp, Mail, MapPin } from 'lucide-react'
import { jumpTo } from '../smooth.js'

const LINKS = [['Arena', '#arena'], ['How it works', '#how'], ['Contact', '#contact']]

export default function Footer() {
  return (
    <footer id="contact" className="relative z-10 border-t border-cyan-300/15 bg-ink px-5 pb-8 pt-14 sm:px-8 lg:px-[5vw]">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <a href="#" onClick={(e) => { e.preventDefault(); jumpTo(0) }} className="inline-flex items-center gap-2.5">
            <img src="/brand/logo.webp" alt="" className="h-9 w-9" />
            <span className="text-lg font-semibold">Fusion Court</span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
            Book your seat in a 3D basketball arena. Pick a column, preview the real view from your seat, then book with confidence.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="text-xs font-medium tracking-[0.25em] text-cyan-300">EXPLORE</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {LINKS.map(([l, h]) => (
              <li key={l}><a href={h} className="text-white/70 transition hover:text-cyan-300">{l}</a></li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-medium tracking-[0.25em] text-cyan-300">CONTACT</p>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-cyan-300" /> <a href="mailto:hello@fusioncourt.com" className="transition hover:text-cyan-300">hello@fusioncourt.com</a></li>
            <li className="flex items-center gap-2.5"><MapPin className="h-4 w-4 shrink-0 text-cyan-300" /> Karachi, Pakistan</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex w-full max-w-[1200px] flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="text-xs leading-relaxed text-white/45">
          <p>&copy; {new Date().getFullYear()} Fusion Court. All rights reserved.</p>
          <p className="mt-1.5 max-w-2xl text-white/35">
            3D model &ldquo;Houston Rockets Basketball Stadium&rdquo; by{' '}
            <a className="underline hover:text-white/70" href="https://sketchfab.com/alplaleli" target="_blank" rel="noreferrer">alplaleli</a>,{' '}
            <a className="underline hover:text-white/70" href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>
            {' '}&ndash; modified (retextured, seats regenerated).
          </p>
        </div>
        <button type="button" onClick={() => jumpTo(0)} className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-cyan-300/40 px-4 py-2 text-xs font-medium transition hover:bg-cyan-300/15">
          <ArrowUp className="h-3.5 w-3.5 text-cyan-300" /> Back to top
        </button>
      </div>
    </footer>
  )
}