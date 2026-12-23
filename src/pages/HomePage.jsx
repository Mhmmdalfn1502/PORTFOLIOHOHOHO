import { useEffect } from 'react'
import { Hero } from '../sections/Hero'
import { SelectedWorks } from '../sections/SelectedWorks'
import { About } from '../sections/About'
import { Experience } from '../sections/Experience'
import { Capabilities } from '../sections/Capabilities'
import { Process } from '../sections/Process'
import { ContactBand } from '../sections/ContactBand'

export default function HomePage() {
  useEffect(() => {
    document.title = 'Muhammad Alfan — Graphic Designer, UI/UX & Frontend Developer'
  }, [])

  return (
    <main>
      <Hero />
      <SelectedWorks />
      <About />
      <Experience />
      <Capabilities />
      <Process />
      <ContactBand />
    </main>
  )
}
