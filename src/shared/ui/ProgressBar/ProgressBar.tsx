import styles from './ProgressBar.module.css'

interface ProgressBarProps {
  label: string
  percent: number
  /** Variable de color, por ejemplo var(--color-saving). */
  color: string
}

const FULL = 100

export function ProgressBar({ label, percent, color }: ProgressBarProps) {
  const width = Math.min(percent, FULL)
  return (
    <div
      className={styles.track} role="progressbar" aria-label={label}
      aria-valuemin={0} aria-valuemax={FULL} aria-valuenow={width} aria-valuetext={`${percent} %`}
    >
      <div className={styles.fill} style={{ width: `${width}%`, background: color }} />
    </div>
  )
}
