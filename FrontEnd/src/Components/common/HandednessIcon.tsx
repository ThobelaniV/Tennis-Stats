type HandednessIconProps = {
  handedness: string
  size?: number
  className?: string
}

export function HandednessIcon({
  handedness,
  size = 28,
  className,
}: HandednessIconProps) {
  if (handedness !== 'Left' && handedness !== 'Right') {
    return null
  }

  const isLeft = handedness === 'Left'

  return (
    <span
      role="img"
      aria-label={`${handedness}-handed`}
      title={`${handedness}-handed`}
      className={className}
      style={{
        display: 'inline-flex',
        width: size,
        height: size,
        transform: isLeft ? 'scaleX(-1)' : undefined,
      }}
    >
      <svg
        viewBox="0 0 48 48"
        width="100%"
        height="100%"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17 21V9a2 2 0 0 1 4 0v10V6a2 2 0 0 1 4 0v13V8a2 2 0 0 1 4 0v12l1-8a2 2 0 0 1 4 .3v13.3C34 34 29 40 21 40h-2c-6 0-10-4-10-10V18a2 2 0 0 1 4 0v7" />
        <path d="M13 25V14a2 2 0 0 1 4 0v10" />
        <path d="M17 29c3 2 7 2 10 0" />
        <path d="M21 19v8M25 19v8M29 20v7" />
      </svg>
    </span>
  )
}
