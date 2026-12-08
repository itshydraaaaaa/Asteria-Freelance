'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import gsap from 'gsap'
import Image from 'next/image'
import { Search, ShieldCheck, BadgeCheck, MapPin, Wallet, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/components/providers/LanguageContext'

function formatCompact(v: number) {
  if (v >= 1000000) return (v / 1000000).toFixed(1) + 'M'
  if (v >= 1000)    return (v / 1000).toFixed(0) + 'K'
  return String(v)
}

export function HeroSection() {
  const { t } = useLanguage()
  const [searchQuery, setSearchQuery] = useState('')
  const wordsRef = useRef<HTMLSpanElement[]>([])
  const statRefs = useRef<HTMLSpanElement[]>([])
  const [statsData, setStatsData] = useState({
    freelancerCount: 12,
    successRate: 99.4,
    avgDeliveryHours: 24,
    totalPaidOut: 2400,
  })

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await fetch('/api/stats')
        if (res.ok) {
          const data = await res.json()
          setStatsData({
            freelancerCount: data.freelancerCount || 12,
            successRate: data.successRate || 99.4,
            avgDeliveryHours: data.avgDeliveryHours || 24,
            totalPaidOut: data.totalPaidOut || 2400,
          })
        }
      } catch {}
    }
    loadStats()
  }, [])

  const dynamicStats = [
    { value: statsData.freelancerCount,   label: 'Verified Freelancers', suffix: '+' },
    { value: statsData.successRate,        label: 'Escrow Success Rate', suffix: '%' },
    { value: statsData.avgDeliveryHours,   label: 'Avg Delivery Hours', suffix: 'h' },
    { value: statsData.totalPaidOut,       label: 'Secured Payments', prefix: '$', compact: true },
  ]

  useEffect(() => {
    try {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const validEls = wordsRef.current.filter(Boolean)
        if (validEls.length > 0) {
          gsap.fromTo(
            validEls,
            // Asteria reveal: words rise from a soft blur, 80 ms apart, ease (0.22, 1, 0.36, 1)
            { y: 24, opacity: 0, filter: 'blur(8px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, stagger: 0.08, ease: 'expo.out' }
          )
        }
      })
      return () => mm.revert()
    } catch {}
  }, [])

  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      dynamicStats.forEach((s, i) => {
        const el = statRefs.current[i]
        if (!el) return
        gsap.to({ val: 0 }, {
          val: s.value, duration: 1.4, delay: 0.2,
          ease: 'power2.out', snap: { val: 0.1 },
          onUpdate() {
            const v = (this.targets()[0] as any).val
            el.textContent = s.compact ? formatCompact(v) : String(Number(v).toFixed(s.value % 1 === 0 ? 0 : 1))
          },
        })
      })
    })
    return () => mm.revert()
  }, [statsData])

  const WORDS = [t('heroHeading1'), t('heroHeading2'), t('heroHeading3')]

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-lattice-dark text-ast-ivory">
      {/* soft vignette so the lattice reads as texture, not noise */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(11,15,20,0.2)_0%,rgba(11,15,20,0.92)_75%)] pointer-events-none" />

      {/* frame marks + slate, as on every Asteria frame */}
      <div className="absolute inset-6 lg:inset-10 z-10 pointer-events-none text-ast-ivory frame-marks" />
      <div className="absolute top-[5.5rem] right-8 lg:right-14 z-10 slate text-ast-ivory/40 hidden md:block">AF · 01 / Marketplace</div>

      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-12 w-full flex flex-col lg:flex-row items-center justify-between gap-14 py-28 lg:py-36">

        {/* Left column */}
        <div className="flex-1 max-w-2xl">
          <p className="slate text-ast-aqua mb-8">{t('heroBadge')}</p>

          <h1 className="font-display text-[3.4rem] sm:text-7xl lg:text-[5.6rem] text-ast-ivory mb-8">
            {WORDS.map((word, i) => (
              <span key={i} className="block overflow-hidden pb-1">
                <span
                  ref={el => { if (el) wordsRef.current[i] = el }}
                  className={`block ${i === 2 ? 'text-ast-aqua' : ''}`}
                >
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <p className="text-ast-ivory/70 text-lg leading-relaxed mb-9 max-w-xl">
            {t('heroSubtitle')}
          </p>

          {/* Search */}
          <div className="relative mb-8 max-w-lg">
            <div className="relative flex items-center bg-ast-ivory rounded-control p-1.5 focus-within:ring-2 focus-within:ring-ast-light transition-all">
              <Search size={18} className="text-ast-faint ml-3 mr-1" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('heroSearchPlaceholder')}
                aria-label={t('heroSearchPlaceholder')}
                className="w-full bg-transparent text-ast-ink placeholder-ast-faint text-sm outline-none px-2 py-2.5"
              />
              <Link
                href={`/explore${searchQuery ? `?query=${encodeURIComponent(searchQuery)}` : ''}`}
                className="bg-ast-primary text-white px-5 py-3 rounded-[8px] font-semibold text-sm flex items-center gap-2 hover:bg-ast-dark transition-colors shrink-0"
              >
                {t('heroSearchBtn')} <ArrowRight size={14} />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-3 text-xs text-ast-ivory/55">
              <span className="text-ast-ivory/75">{t('heroTrending')}</span>
              {['Next.js 14', 'Figma UI', 'Python AI', 'Mobile App'].map((tag, idx) => (
                <Link
                  key={idx}
                  href={`/explore?category=${encodeURIComponent(tag)}`}
                  className="hover:text-ast-aqua transition-colors underline underline-offset-4 decoration-ast-ivory/25"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap gap-3 mb-12">
            <Link
              href="/explore"
              className="font-semibold bg-ast-aqua text-ast-navy rounded-control px-7 py-3.5 transition-colors hover:bg-ast-ivory flex items-center gap-2"
            >
              {t('heroExploreServices')} <ArrowRight size={16} />
            </Link>
            <Link
              href="/post-job"
              className="font-semibold border border-ast-ivory/30 text-ast-ivory rounded-control px-7 py-3.5 transition-colors hover:border-ast-ivory hover:bg-ast-ivory/5"
            >
              {t('heroPostProject')}
            </Link>
          </div>

          {/* Promises */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 border-t border-ast-ivory/15 pt-7">
            {[
              { title: t('featEscrowTitle'),  desc: t('featEscrowDesc'),  icon: ShieldCheck },
              { title: t('featKycTitle'),     desc: t('featKycDesc'),     icon: BadgeCheck },
              { title: t('featLocalTitle'),   desc: t('featLocalDesc'),   icon: Wallet },
              { title: t('featTunisiaTitle'), desc: t('featTunisiaDesc'), icon: MapPin },
            ].map((feat, i) => (
              <div key={i} className="flex items-start gap-3">
                <feat.icon size={18} strokeWidth={1.5} className="text-ast-aqua shrink-0 mt-0.5" />
                <div>
                  <dt className="font-semibold text-sm text-ast-ivory">{feat.title}</dt>
                  <dd className="text-ast-ivory/55 text-xs mt-0.5 leading-relaxed">{feat.desc}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        {/* Right column: the star + a product moment */}
        <div className="relative flex-1 w-full max-w-md lg:max-w-lg h-[420px] lg:h-[560px] flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full text-ast-ivory/15" viewBox="0 0 400 560" fill="none" aria-hidden="true">
            {/* construction: circle + 48.9° diagonals */}
            <circle cx="200" cy="250" r="170" stroke="currentColor" strokeDasharray="2 6" />
            <circle cx="200" cy="250" r="96" stroke="currentColor" />
            <line x1="200" y1="0" x2="200" y2="560" stroke="currentColor" />
            <line x1="-40" y1="460" x2="440" y2="40" stroke="currentColor" />
            <line x1="440" y1="460" x2="-40" y2="40" stroke="currentColor" />
          </svg>
          <Image
            src="/brand/asteria-mark_white.svg"
            alt=""
            width={877}
            height={1134}
            priority
            className="relative w-[40%] h-auto -mt-44 drop-shadow-[0_0_60px_rgba(80,203,212,0.25)]"
          />

          {/* escrow card, straight from the product UI spec */}
          <div className="absolute bottom-0 lg:bottom-4 right-0 w-[300px] sm:w-[320px] rounded-card bg-ast-dark p-5 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <p className="text-[11px] text-ast-light">Escrow · {statsData.successRate}% released on approval</p>
            <p className="font-semibold text-white mt-1">Payment held safely</p>
            <p className="text-white/70 text-xs mt-1 leading-relaxed">Released to the freelancer when you approve the delivery.</p>
            <div className="mt-4 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full w-2/3 rounded-full bg-ast-light" />
            </div>
            <div className="mt-3 flex justify-between text-[11px] text-white/55 font-mono">
              <span><span ref={el => { if (el) statRefs.current[0] = el }}>0</span>+ freelancers</span>
              <span><span ref={el => { if (el) statRefs.current[2] = el }}>0</span>h avg. delivery</span>
            </div>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 text-ast-ivory/40 flex flex-col items-center gap-1 pointer-events-none">
        <span className="slate">Scroll</span>
        <svg width="12" height="22" viewBox="0 0 16 24" fill="none" aria-hidden="true">
          <path d="M8 4 L8 20 M2 14 L8 20 L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </section>
  )
}
