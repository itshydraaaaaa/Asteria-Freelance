'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/components/providers/LanguageContext'

function readConsent(): string | null {
  try {
    return localStorage.getItem('asteria_cookie_consent')
  } catch {
    return 'essential_only'
  }
}

function saveConsent(value: string) {
  try {
    localStorage.setItem('asteria_cookie_consent', value)
  } catch {
    /* storage blocked: the banner simply closes for this visit */
  }
}

/**
 * Compact consent bar. It sits in the bottom corner, one line on desktop,
 * and never covers the work area of the dashboard.
 */
export function CookieConsentBanner() {
  const { t, dir } = useLanguage()
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    if (!readConsent()) setShowBanner(true)
  }, [])

  const close = (value: string) => {
    saveConsent(value)
    setShowBanner(false)
  }

  if (!showBanner) return null

  return (
    <div
      dir={dir}
      role="region"
      aria-label={t('cookieRegion')}
      className="fixed bottom-4 inset-x-4 md:inset-x-auto md:start-4 md:max-w-[34rem] z-50 rounded-card border border-ast-muted bg-white/95 backdrop-blur px-4 py-3 shadow-[0_8px_30px_rgba(11,15,20,.12)] cookie-rise"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="flex-1 text-[13px] leading-snug text-ast-gray">
          {t('cookieText')}{' '}
          <Link href="/privacy" className="font-semibold text-ast-primary underline-offset-2 hover:underline">
            {t('cookiePolicy')}
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => close('essential_only')} className="btn btn-secondary px-3.5 py-2 text-[13px]">
            {t('cookieEssential')}
          </button>
          <button onClick={() => close('accepted')} className="btn btn-primary px-3.5 py-2 text-[13px]">
            {t('cookieAccept')}
          </button>
        </div>
      </div>
    </div>
  )
}
