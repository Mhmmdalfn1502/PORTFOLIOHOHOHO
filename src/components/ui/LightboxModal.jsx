import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useTransition } from '../../context/TransitionContext'

export function LightboxModal() {
  const { lightbox, openLightbox, closeLightbox } = useTransition()

  useEffect(() => {
    if (!lightbox) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox()
      if (lightbox.images?.length > 1) {
        if (e.key === 'ArrowRight') {
          openLightbox({ ...lightbox, index: (lightbox.index + 1) % lightbox.images.length })
        }
        if (e.key === 'ArrowLeft') {
          openLightbox({
            ...lightbox,
            index: (lightbox.index - 1 + lightbox.images.length) % lightbox.images.length,
          })
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, openLightbox, closeLightbox])

  if (!lightbox || !lightbox.images?.length) return null

  const { images, index, title } = lightbox
  const current = images[index]
  const hasMultiple = images.length > 1

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image preview`}
      className="fixed inset-0 z-[85] flex flex-col justify-between bg-[#0B0A0F]/95 p-4 text-[#F7F6F2] backdrop-blur-md sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="font-index text-[#7976EB]">
            {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
          <span className="truncate text-sm font-medium">{title}</span>
        </div>
        <button
          type="button"
          onClick={closeLightbox}
          aria-label="Close preview"
          className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-colors hover:border-white/40"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
        {hasMultiple && (
          <button
            type="button"
            aria-label="Previous image"
            onClick={() =>
              openLightbox({
                ...lightbox,
                index: (index - 1 + images.length) % images.length,
              })
            }
            className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center border border-white/15 bg-[#0B0A0F]/70 text-white transition-colors hover:border-[#7976EB]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <img
          src={current.src || current}
          alt={current.alt || title}
          className="max-h-[82vh] w-auto max-w-[90vw] object-contain"
        />

        {hasMultiple && (
          <button
            type="button"
            aria-label="Next image"
            onClick={() =>
              openLightbox({
                ...lightbox,
                index: (index + 1) % images.length,
              })
            }
            className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center border border-white/15 bg-[#0B0A0F]/70 text-white transition-colors hover:border-[#7976EB]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-3 font-index text-[#858391]">
        <span>Use arrow keys or Esc</span>
        <span>{title}</span>
      </div>
    </div>
  )
}
