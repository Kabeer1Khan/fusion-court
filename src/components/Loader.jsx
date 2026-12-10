import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'

export default function Loader() {
  const { progress } = useProgress()
  const [gone, setGone] = useState(false)
  const [fade, setFade] = useState(false)
  useEffect(() => {
    const finish = () => { document.documentElement.dataset.ready = '1'; setFade(true); setTimeout(() => setGone(true), 700) }
    if (progress >= 100) { const t = setTimeout(finish, 450); return () => clearTimeout(t) }
  }, [progress])
  useEffect(() => { const t = setTimeout(() => { document.documentElement.dataset.ready = '1'; setFade(true); setTimeout(() => setGone(true), 700) }, 12000); return () => clearTimeout(t) }, [])
  if (gone) return null
  return (
    <div className={`fixed inset-0 z-[100] grid place-items-center bg-ink transition-opacity duration-700 ${fade ? 'pointer-events-none opacity-0' : 'opacity-100'}`} role="status" aria-label="Loading arena">
      <div className="flex w-56 flex-col items-center gap-5">
        <img src="/brand/logo.webp" alt="" className="pulse-soft h-16 w-16" style={{ animation: 'pulse-soft 1.6s ease-in-out infinite' }} />
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-sky-400 transition-[width] duration-300" style={{ width: `${Math.max(6, progress)}%` }} />
        </div>
        <p className="text-xs tracking-[0.3em] text-white/60">LOADING ARENA</p>
      </div>
    </div>
  )
}
