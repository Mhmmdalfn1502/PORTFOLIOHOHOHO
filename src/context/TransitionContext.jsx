import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const TransitionContext = createContext(null)

export function TransitionProvider({ children, lenisRef }) {
  const navigate = useNavigate()
  const curtainRef = useRef(null)
  const labelRef = useRef(null)
  const [isContactOpen, setIsContactOpen] = useState(false)
  const [cursorState, setCursorState] = useState({ mode: 'default', label: '' })
  const [lightbox, setLightbox] = useState(null)
  const isTransitioningRef = useRef(false)

  const navigateTo = useCallback(
    (to, label = '') => {
      if (isTransitioningRef.current) return
      const [pathPart, hashPart] = to.split('#')
      const currentPath = window.location.pathname

      // Same-page anchor jump
      if ((!pathPart || pathPart === currentPath) && hashPart) {
        const el = document.getElementById(hashPart)
        if (el) {
          if (lenisRef?.current) {
            lenisRef.current.scrollTo(el, { offset: -64, duration: 1.15 })
          } else {
            el.scrollIntoView({ behavior: 'smooth' })
          }
        }
        return
      }

      if (pathPart === currentPath && !hashPart) {
        if (lenisRef?.current) {
          lenisRef.current.scrollTo(0, { duration: 0.9 })
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        return
      }

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const curtain = curtainRef.current
      if (prefersReduced || !curtain) {
        navigate(pathPart || '/')
        window.scrollTo(0, 0)
        if (hashPart) {
          window.setTimeout(() => {
            document.getElementById(hashPart)?.scrollIntoView()
          }, 80)
        }
        return
      }

      isTransitioningRef.current = true
      if (labelRef.current) {
        labelRef.current.textContent = label || 'Loading'
      }

      const tl = gsap.timeline({
        onComplete: () => {
          isTransitioningRef.current = false
        },
      })

      tl.set(curtain, { display: 'flex', yPercent: 100 })
        .to(curtain, {
          yPercent: 0,
          duration: 0.52,
          ease: 'expo.inOut',
        })
        .add(() => {
          setCursorState({ mode: 'default', label: '' })
          navigate(pathPart || '/')
          if (lenisRef?.current) {
            lenisRef.current.scrollTo(0, { immediate: true })
          } else {
            window.scrollTo(0, 0)
          }
        })
        .to({}, { duration: 0.14 })
        .add(() => {
          ScrollTrigger.refresh()
          if (hashPart) {
            window.setTimeout(() => {
              const target = document.getElementById(hashPart)
              if (target) {
                if (lenisRef?.current) {
                  lenisRef.current.scrollTo(target, { offset: -64, immediate: true })
                } else {
                  target.scrollIntoView()
                }
              }
            }, 60)
          }
        })
        .to(curtain, {
          yPercent: -100,
          duration: 0.58,
          ease: 'expo.inOut',
        })
        .set(curtain, { display: 'none' })
    },
    [navigate, lenisRef],
  )

  const openContact = useCallback(() => {
    setIsContactOpen(true)
    lenisRef?.current?.stop()
  }, [lenisRef])

  const closeContact = useCallback(() => {
    setIsContactOpen(false)
    lenisRef?.current?.start()
  }, [lenisRef])

  const openLightbox = useCallback(
    (payload) => {
      setLightbox(payload)
      lenisRef?.current?.stop()
    },
    [lenisRef],
  )

  const closeLightbox = useCallback(() => {
    setLightbox(null)
    lenisRef?.current?.start()
  }, [lenisRef])

  return (
    <TransitionContext.Provider
      value={{
        navigateTo,
        curtainRef,
        labelRef,
        isContactOpen,
        openContact,
        closeContact,
        cursorState,
        setCursorState,
        lightbox,
        openLightbox,
        closeLightbox,
        lenisRef,
      }}
    >
      {children}
    </TransitionContext.Provider>
  )
}

export function useTransition() {
  const ctx = useContext(TransitionContext)
  if (!ctx) throw new Error('useTransition must be used inside TransitionProvider')
  return ctx
}
