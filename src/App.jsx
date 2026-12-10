import Stage from './three/Stage.jsx'
import Loader from './components/Loader.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Columns from './components/Columns.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Footer from './components/Footer.jsx'
import SectionHud from './components/SectionHud.jsx'
import SeatCard from './components/SeatCard.jsx'
import PreviewHud from './components/PreviewHud.jsx'
import { useEffect } from 'react'
import { useArena } from './store.js'
import { initSmoothScroll, lockScroll, unlockScroll, jumpTo } from './smooth.js'

export default function App() {
  const section = useArena((s) => s.section)
  useEffect(() => { initSmoothScroll(); useArena.getState().load() }, [])
  useEffect(() => {                      // opened column: freeze page scroll, keep the camera driven by the column only
    const root = document.documentElement
    if (section) { jumpTo(document.getElementById('arena')); root.classList.add('locked'); lockScroll() }
    else { root.classList.remove('locked'); unlockScroll() }
  }, [section])
  return (
    <>
      <Loader />
      <Stage />
      <Navbar />
      <SectionHud />
      <SeatCard />
      <PreviewHud />
      <main className="relative z-10">
        <Hero />
        <Columns />
        <HowItWorks />
      </main>
      <Footer />
    </>
  )
}