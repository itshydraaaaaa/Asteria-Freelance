import type { Metadata } from 'next'
import Script from 'next/script'
import localFont from 'next/font/local'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Providers } from '@/components/providers/Providers'
import { CustomCursor } from '@/components/cursor/CustomCursor'
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar'
import { CookieConsentBanner } from '@/components/common/CookieConsentBanner'

// Asteria identity v3.0 — self-hosted, no Google Fonts round-trip.
// Display: Instrument Serif · Product UI: Manrope (v2.1 product tokens) · Slates: JetBrains Mono
const instrumentSerif = localFont({
  src: './fonts/instrument-serif-400.woff2',
  weight: '400',
  variable: '--font-instrument',
  display: 'swap',
})
const manrope = localFont({
  src: './fonts/manrope-variable.woff2',
  weight: '200 800',
  variable: '--font-manrope',
  display: 'swap',
})
const mono = localFont({
  src: './fonts/mono.woff2',
  weight: '500',
  variable: '--font-jbmono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://asteriafreelance.com'),
  title: {
    default: 'Asteria Freelance — Tunisia & Global Digital Escrow Marketplace',
    template: '%s | Asteria Freelance',
  },
  description: 'Tunisia’s premier digital freelance marketplace. Connect with vetted freelancers, fund milestone escrow safely, and pay via TND (Flouci/Konnect) or USD (Stripe).',
  keywords: [
    'Asteria Freelance',
    'Asteria Club',
    'Freelancers in Tunisia',
    'Escrow Marketplace Tunisia',
    'Web Development Tunisia',
    'Graphic Design Tunisia',
    'AI Freelancers',
    'TND Escrow Payments',
    'Flouci Freelance',
    'Konnect Escrow',
  ],
  authors: [{ name: 'Asteria Technologies' }],
  creator: 'Asteria',
  publisher: 'Asteria',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Asteria Freelance — Learn. Create. Connect. Transact.',
    description: 'Empowering Tunisian and global digital talent with secure escrow payments, mathematical double-entry ledgers, and verified gigs.',
    url: 'https://asteriafreelance.com',
    siteName: 'Asteria Freelance',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'Asteria Freelance Marketplace',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Asteria Freelance — Digital Marketplace & Escrow',
    description: 'Empowering Tunisian and global talent with secure escrow payments and verified gigs.',
    images: ['/og.png'],
    creator: '@AsteriaClub',
  },
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/apple-icon.png',
  },
  verification: {
    google: [
      'vpRLb_4omj-Nnk1eYBoUcj569uHIj3uu37BUr2BDzuE',
      'UjvPHiod5OhQr55JBY3ef5nC9G1ZpIMRJ98lrz-WXYQ',
    ],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${manrope.variable} ${mono.variable}`}>
      <head>
        {/* dns-prefetch only — preconnect was flagged as unused by Lighthouse on the homepage */}
        <link rel="dns-prefetch" href="https://tvuktwtartbqmggndinu.supabase.co" />
        <meta name="google-site-verification" content="vpRLb_4omj-Nnk1eYBoUcj569uHIj3uu37BUr2BDzuE" />
        <meta name="google-site-verification" content="UjvPHiod5OhQr55JBY3ef5nC9G1ZpIMRJ98lrz-WXYQ" />
      </head>
      <body className="font-body bg-white text-black antialiased">
        <Providers>
          <CustomCursor />
          <ScrollProgressBar />
          <Navbar />
          <main>{children}</main>
          <Footer />
          <CookieConsentBanner />
        </Providers>
        <Script
          src={`https://www.google.com/recaptcha/enterprise.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '6Lct-sotAAAAAJP3cxUTmxs5JYE_TTzH9pG0kPS7'}`}
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}
