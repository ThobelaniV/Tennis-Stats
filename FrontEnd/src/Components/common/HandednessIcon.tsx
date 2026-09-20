type HandednessIconProps = {
  handedness: string
  size?: number
  className?: string
}

// Painted with currentColor via a mask (see .app-icon in theme.css), so it
// recolours with its context -- white in dark mode, black in light mode --
// exactly like the app's other PNG icons.
export function HandednessIcon({
  handedness,
  size = 28,
  className,
}: HandednessIconProps) {
  if (handedness !== 'Left' && handedness !== 'Right') {
    return null
  }

  const iconClass = handedness === 'Left' ? 'app-icon-handedness-left' : 'app-icon-handedness-right'

  return (
    <span
      role="img"
      aria-label={`${handedness}-handed`}
      title={`${handedness}-handed`}
      className={['app-icon', iconClass, className].filter(Boolean).join(' ')}
      style={{
        width: size,
        height: size,
      }}
    />
  )
}
