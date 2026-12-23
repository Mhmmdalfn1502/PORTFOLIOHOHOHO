import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useLenis } from './hooks/useLenis'
import { TransitionProvider } from './context/TransitionContext'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { CustomCursor } from './components/layout/CustomCursor'
import { RouteCurtain } from './components/motion/RouteCurtain'
import { ContactModal } from './components/ui/ContactModal'
import { LightboxModal } from './components/ui/LightboxModal'
import HomePage from './pages/HomePage'

const WorkArchivePage = lazy(() => import('./pages/WorkArchivePage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))

function AppShell() {
  const lenisRef = useLenis()

  return (
    <TransitionProvider lenisRef={lenisRef}>
      <div className="relative min-h-screen bg-[#0B0A0F] text-[#F7F6F2]">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:bg-[#2824DC] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to main content
        </a>

        {/* Subtle analog grain texture */}
        <div className="film-grain" aria-hidden="true" />

        <Header />

        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#0B0A0F] font-index text-[#7976EB]">
              Loading…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/work" element={<WorkArchivePage />} />
            <Route path="/work/:slug" element={<ProjectDetailPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>

        <Footer />

        {/* Persistent overlays & motion layers */}
        <CustomCursor />
        <RouteCurtain />
        <ContactModal />
        <LightboxModal />
      </div>
    </TransitionProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
