'use client'

import Image from 'next/image'
import { useState } from 'react'

/**
 * Cover image for a gig card. When there is no image, or the image fails to
 * load, it falls back to an Asteria lattice panel with the category name, so a
 * card never shows a broken-image icon or a stray alt text.
 */
export function GigCover({
  src,
  alt,
  category,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
}: {
  src?: string | null
  alt: string
  category?: string | null
  sizes?: string
}) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="absolute inset-0 bg-ast-dark bg-lattice-dark-overlay flex items-end p-4">
        <span className="font-display text-xl text-white/85 leading-tight">{category || 'Asteria'}</span>
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
    />
  )
}
