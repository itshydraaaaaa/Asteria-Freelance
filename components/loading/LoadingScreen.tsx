'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Image from 'next/image'

export function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [fading, setFading] = useState(false)
  const completedRef = useRef(false)

  const finish = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    setFading(true)
    if (typeof window !== 'undefined') {
      try { sessionStorage.setItem('ast-loaded', '1') } catch {}
    }
    setTimeout(() => {
      onComplete()
    }, 300)
  }, [onComplete])

  useEffect(() => {
    if (typeof window === 'undefined') {
      onComplete()
      return
    }

    // Check if user already saw the loader in this session
    try {
      const seen = sessionStorage.getItem('ast-loaded')
      if (seen) {
        onComplete()
        return
      }
    } catch {}

    // Ironclad safety timer: screen ALWAYS reveals within 500ms max
    const timer = setTimeout(finish, 500)
    return () => clearTimeout(timer)
  }, [finish, onComplete])

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] bg-ast-navy flex flex-col items-center justify-center transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >

      {/* Logo in motion: opacity + a gentle scale only (Brand Guidelines p.30) */}
      <div className="mb-6 animate-[astReveal_0.9s_cubic-bezier(0.22,1,0.36,1)_both]">
        <Image src="/brand/asteria-freelance_white.svg" alt="Asteria Freelance" width={186} height={60} priority style={{ height: 48, width: 'auto' }} />
      </div>

      <div className="w-24 h-0.5 bg-white/10 rounded-full mt-3 overflow-hidden">
        <div className="w-full h-full bg-ast-light animate-[loadingBar_0.5s_ease-in-out_infinite]" />
      </div>

      <style>{`
        @keyframes astReveal { from { opacity: 0; transform: scale(0.96); filter: blur(6px) } to { opacity: 1; transform: scale(1); filter: blur(0) } }
        @keyframes loadingBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  )
}
