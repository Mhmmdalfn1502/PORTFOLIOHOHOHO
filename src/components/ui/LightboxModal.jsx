import { useEffect } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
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
  const isVideo = current?.type === 'video'
  const hasMultiple = images.length > 1

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} ${isVideo ? 'video' : 'image'} preview`}
      className="fixed inset-0 z-[85] flex flex-col justify-between bg-[#0B0A0F]/95 p-4 text-[#F7F6F2] backdrop-blur-md sm:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <span className="font-index shrink-0 text-[#7976EB]">
            {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
          </span>
          <span className="truncate text-sm font-medium">{current.alt || title}</span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isVideo && current.driveUrl && (
            <a
              href={current.driveUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="font-index inline-flex h-10 items-center gap-1.5 border border-white/15 px-3 text-white transition-colors hover:border-[#7976EB] hover:text-[#C9C8F6]"
            >
              <span>Open in Drive</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close preview"
            className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-colors hover:border-white/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
        {hasMultiple && (
          <button
            type="button"
            aria-label={isVideo ? 'Previous reel' : 'Previous image'}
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

        {isVideo ? (
          <div className="aspect-[9/16] h-[78vh] max-h-[820px] max-w-[82vw] overflow-hidden border border-white/15 bg-black shadow-2xl">
            <iframe
              key={current.embedUrl}
              src={current.embedUrl}
              title={current.alt || title}
              allow="autoplay; fullscreen; encrypted-media"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <img
            src={current.src || current}
            alt={current.alt || title}
            className="max-h-[82vh] w-auto max-w-[90vw] object-contain"
          />
        )}

        {hasMultiple && (
          <button
            type="button"
            aria-label={isVideo ? 'Next reel' : 'Next image'}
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
