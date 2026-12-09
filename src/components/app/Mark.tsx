import { cn } from '@/lib/utils'

/**
 * The mark: a compass needle inside a rounded square, cut so the north half
 * carries the accent. Reads as a wayfinding device rather than a paper plane,
 * and stays legible at 20px in a browser tab.
 */
export function Mark({ size = 34, tone = 'brand' }: { size?: number; tone?: 'brand' | 'light' }) {
  const bg = tone === 'brand' ? 'var(--wf-plum)' : 'var(--wf-white)'
  const fg = tone === 'brand' ? 'var(--wf-white)' : 'var(--wf-plum)'
  const accent = 'var(--wf-sun)'

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Wayfarer" className="shrink-0">
      <rect width="48" height="48" rx="13" fill={bg} />
      <circle cx="24" cy="24" r="14.5" fill="none" stroke={fg} strokeOpacity="0.28" strokeWidth="1.6" />
      {/* the needle: a four-point compass rose drawn as two triangles */}
      <path d="M24 9.5 L28.2 19.8 L38.5 24 L28.2 28.2 L24 38.5 L19.8 28.2 L9.5 24 L19.8 19.8 Z" fill={fg} fillOpacity="0.22" />
      <path d="M24 9.5 L28.2 19.8 L24 24 L19.8 19.8 Z" fill={accent} />
      <path d="M24 9.5 L28.2 19.8 L24 24 L19.8 19.8 Z" fill={fg} fillOpacity="0.9" />
      <circle cx="24" cy="24" r="2.4" fill={bg} />
    </svg>
  )
}

export function Wordmark({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span
      className={cn('font-[family-name:var(--wf-font-display)] text-[1.32rem] font-bold tracking-[-0.04em]', className)}
      style={{ color: light ? '#fff' : 'var(--wf-ink)' }}
    >
      Wayfarer
    </span>
  )
}

export function Lockup({ size = 32, light, className }: { size?: number; light?: boolean; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <Mark size={size} tone={light ? 'light' : 'brand'} />
      <Wordmark light={light} />
    </span>
  )
}

/** the needle alone, for rails and empty states */
export function NeedleGlyph({ className, color = 'var(--wf-plum)' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke={color} strokeOpacity="0.25" strokeWidth="1.4" />
      <path d="M12 3.6 L14.4 9.6 L20.4 12 L14.4 14.4 L12 20.4 L9.6 14.4 L3.6 12 L9.6 9.6 Z" fill={color} fillOpacity="0.18" />
      <path d="M12 3.6 L14.4 9.6 L12 12 L9.6 9.6 Z" fill={color} />
    </svg>
  )
}
