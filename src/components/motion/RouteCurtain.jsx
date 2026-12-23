import { useTransition } from '../../context/TransitionContext'

export function RouteCurtain() {
  const { curtainRef, labelRef } = useTransition()

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] hidden flex-col items-center justify-center bg-[#2824DC] text-white"
    >
      <div className="flex flex-col items-center gap-6">
        <img
          src="/brand/mark-white.png"
          alt=""
          className="h-14 w-14 object-contain opacity-95"
        />
        <span
          ref={labelRef}
          className="font-index text-xs tracking-[0.2em] text-white/90"
        >
          Loading
        </span>
      </div>
    </div>
  )
}
