import { ICON_PATHS, type IconName } from './paths'

interface IconProps {
  name: IconName
  size?: number
}

const DEFAULT_SIZE = 24

/** Siempre decorativo: el texto o el aria-label lo pone quien lo usa. */
export function Icon({ name, size = DEFAULT_SIZE }: IconProps) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  )
}
