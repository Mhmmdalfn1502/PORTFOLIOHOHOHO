export function RollingText({ children, className = '' }) {
  return (
    <span className={`rolling-text ${className}`}>
      <span className="rolling-text-inner">
        <span className="block">{children}</span>
        <span className="block" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  )
}
