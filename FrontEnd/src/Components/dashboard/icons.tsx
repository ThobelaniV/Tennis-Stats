import type { ReactNode, SVGProps } from 'react'

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number
}

function OutlineIcon({ size = 20, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}

export function TennisBallIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M4 6.5C9 9 9 15 4 17.5" />
      <path d="M20 6.5C15 9 15 15 20 17.5" />
    </OutlineIcon>
  )
}

// A monochrome PNG icon (from FrontEnd/public/icons) rendered as a
// currentColor mask, so it recolours to match its context exactly the way the
// SVG icons do -- accent on a stat tile, white on the active nav link, text
// colour in a heading.
function MaskIcon({
  variant,
  size = 20,
  className,
}: {
  variant: 'dashboard' | 'players' | 'matches'
  size?: number
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={`app-icon app-icon-${variant}${className ? ` ${className}` : ''}`}
      style={{ width: size, height: size }}
    />
  )
}

export function DashboardIcon({ size, className }: IconProps) {
  return <MaskIcon variant="dashboard" size={size} className={className} />
}

export function PlayersIcon({ size, className }: IconProps) {
  return <MaskIcon variant="players" size={size} className={className} />
}

export function MatchesIcon({ size, className }: IconProps) {
  return <MaskIcon variant="matches" size={size} className={className} />
}

export function RacketIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="9" cy="9" r="5.5" />
      <line x1="9" y1="4" x2="9" y2="14" />
      <line x1="4" y1="9" x2="14" y2="9" />
      <line x1="12.3" y1="12.3" x2="20.5" y2="20.5" />
    </OutlineIcon>
  )
}

export function AnalyticsIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <rect x="3.5" y="10" width="4" height="10.5" rx="1" />
      <rect x="10" y="4" width="4" height="16.5" rx="1" />
      <rect x="16.5" y="13" width="4" height="7.5" rx="1" />
    </OutlineIcon>
  )
}

export function CompareIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="8" cy="8" r="4.5" />
      <circle cx="16" cy="16" r="4.5" />
      <line x1="8" y1="12.5" x2="8" y2="15" />
      <line x1="16" y1="8.5" x2="16" y2="11" />
    </OutlineIcon>
  )
}

export function NotesIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <rect x="9" y="2" width="6" height="4" rx="1" />
      <line x1="8" y1="11.5" x2="16" y2="11.5" />
      <line x1="8" y1="15.5" x2="16" y2="15.5" />
    </OutlineIcon>
  )
}

export function TrophyIcon(props: IconProps) {
  const size = props.size ?? 28

  return (
    <svg
      {...props}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="#f2c14e"
      stroke="#a66a00"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 4h10v4a5 5 0 0 1-10 0V4z" />
      <path d="M7 5H4.5A2.5 2.5 0 0 0 7 9.5" />
      <path d="M17 5h2.5A2.5 2.5 0 0 1 17 9.5" />
      <line x1="12" y1="13" x2="12" y2="17" />
      <path d="M9 17h6l1 4H8l1-4z" />
      <path d="M9 6h6" stroke="#ffe9a3" />
    </svg>
  )
}

export function PencilIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M14.5 4.5l4 4L7 20H3v-4L14.5 4.5z" />
      <path d="M12.5 6.5l4 4" />
    </OutlineIcon>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7l1 12.5a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4L19 7" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </OutlineIcon>
  )
}

export function LocationIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M12 21s7-7.6 7-12.3a7 7 0 1 0-14 0C5 13.4 12 21 12 21z" />
      <circle cx="12" cy="8.7" r="2.5" />
    </OutlineIcon>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
    </OutlineIcon>
  )
}

export function BellIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </OutlineIcon>
  )
}

export function PulseIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M2 12h4l2-7 4 14 2-9 2 2h6" />
    </OutlineIcon>
  )
}

export function MedalIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="12" cy="14.5" r="6.5" />
      <path d="M12 10.5l1.2 2.4 2.6.4-1.9 1.9.4 2.6-2.3-1.2-2.3 1.2.4-2.6-1.9-1.9 2.6-.4z" />
      <path d="M9 3l-3 6 2.5 1.5L11 5z" />
      <path d="M15 3l3 6-2.5 1.5L13 5z" />
    </OutlineIcon>
  )
}

export function StopwatchIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="12" cy="13.5" r="8" />
      <line x1="12" y1="13.5" x2="12" y2="9" />
      <line x1="9" y1="2" x2="15" y2="2" />
      <line x1="12" y1="2" x2="12" y2="5" />
    </OutlineIcon>
  )
}

export function AceIcon(props: IconProps) {
  return (
    <svg width={props.size ?? 20} height={props.size ?? 20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2l2.9 6.9 7.1.6-5.5 4.7 1.7 7.1L12 17.3 5.8 21.3l1.7-7.1L2 9.5l7.1-.6L12 2z" />
    </svg>
  )
}

export function WinnerIcon(props: IconProps) {
  return (
    <svg width={props.size ?? 20} height={props.size ?? 20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
    </svg>
  )
}

export function ForcedErrorIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <path d="M12 3 21 12 12 21 3 12 12 3z" />
    </OutlineIcon>
  )
}

export function UnforcedErrorIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <line x1="9" y1="9" x2="15" y2="15" />
      <line x1="15" y1="9" x2="9" y2="15" />
    </OutlineIcon>
  )
}

export function DoubleFaultIcon(props: IconProps) {
  return (
    <OutlineIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </OutlineIcon>
  )
}

export function FaultDotIcon(props: IconProps) {
  return (
    <svg width={props.size ?? 12} height={props.size ?? 12} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="6" />
    </svg>
  )
}
