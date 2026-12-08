/**
 * lib/pricing.ts — single source of truth for gig package prices.
 * The gig page shows these, and /api/orders charges exactly these:
 * the buyer can choose a package, never a price.
 */
export const GIG_PACKAGE_MULTIPLIERS: Record<string, number> = {
  'Starter Package': 1,
  'Standard Package': 1.6,
  'Complete Suite': 2.4,
}

export function gigPackagePrice(basePrice: number, packageLabel: string): number | null {
  const multiplier = GIG_PACKAGE_MULTIPLIERS[packageLabel]
  if (!multiplier || !Number.isFinite(basePrice) || basePrice <= 0) return null
  return multiplier === 1 ? Number(basePrice) : Math.round(Number(basePrice) * multiplier)
}
