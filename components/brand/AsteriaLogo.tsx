import Image from 'next/image'

/**
 * Asteria Freelance lockup — the founder's vector, placed as a file.
 * Brand rule: never retype the wordmark, never recolour outside the approved set.
 */
type Variant = 'white' | 'navy' | 'aqua'

export function AsteriaFreelanceLogo({
  variant = 'navy',
  height = 30,
  priority = false,
  className = '',
}: { variant?: Variant; height?: number; priority?: boolean; className?: string }) {
  const width = Math.round((height * 2943) / 950)
  return (
    <Image
      src={`/brand/asteria-freelance_${variant}.svg`}
      alt="Asteria Freelance"
      width={width}
      height={height}
      priority={priority}
      className={className}
      style={{ height, width: 'auto' }}
    />
  )
}

export function AsteriaMark({
  variant = 'navy',
  size = 32,
  className = '',
}: { variant?: Variant; size?: number; className?: string }) {
  return (
    <Image
      src={`/brand/asteria-mark_${variant}.svg`}
      alt="Asteria"
      width={Math.round((size * 877) / 1134)}
      height={size}
      className={className}
      style={{ height: size, width: 'auto' }}
    />
  )
}
