export function HairlineGrid({ variant = 'dark', className = '' }) {
  const borderClass =
    variant === 'light'
      ? 'border-[var(--line-light)]'
      : variant === 'cobalt'
        ? 'border-[var(--line-cobalt)]'
        : 'border-[var(--line-dark)]'

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 mx-auto max-w-[1680px] ${className}`}
    >
      <div className="grid h-full grid-cols-2 md:grid-cols-4">
        <div className={`border-r ${borderClass}`} />
        <div className={`hidden border-r md:block ${borderClass}`} />
        <div className={`hidden border-r md:block ${borderClass}`} />
        <div />
      </div>
    </div>
  )
}
