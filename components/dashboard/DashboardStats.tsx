'use client'
import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { stagger, fadeUp, microHover, popIn } from '@/lib/motion'

interface Metric { label: string; value: string; sub: string }

function CountUp({ target, prefix, suffix }: { target: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!ref.current) return
    let start = 0
    const end = target
    const duration = 1800
    const step = (timestamp: number, startTime: number) => {
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(eased * end)
      if (ref.current) ref.current.textContent = `${prefix ?? ''}${current.toLocaleString()}${suffix ?? ''}`
      if (progress < 1) requestAnimationFrame(ts => step(ts, startTime))
    }
    requestAnimationFrame(ts => step(ts, ts))
  }, [target, prefix, suffix])
  return <span ref={ref}>{prefix}{0}{suffix}</span>
}

function parseMetric(val: string) {
  const cleanVal = val.replace(/[^0-9]/g, '')
  const target = Number(cleanVal) || 0
  const suffix = val.includes('%') ? '%' : val.includes('TND') ? ' TND' : ''
  const prefix = val.includes('$') ? '$' : ''
  return { target, prefix, suffix }
}

export function DashboardStats({ metrics }: { metrics: Metric[] }) {
  // The first metric is the one that matters (money in or money out), so it
  // gets the display face; the rest stay quiet and readable.
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-ast-muted bg-ast-muted xl:grid-cols-4"
    >
      {metrics.map((m, i) => {
        const { target, prefix, suffix } = parseMetric(m.value)
        return (
          <motion.div key={i} variants={fadeUp} className="bg-white p-5 sm:p-6">
            <p className="text-[13px] font-medium text-ast-gray mb-2">{m.label}</p>
            <p className={i === 0
              ? 'font-display text-[2rem] leading-none text-ast-primary'
              : 'font-heading text-2xl font-bold leading-none text-ast-ink'}>
              <CountUp target={target} prefix={prefix} suffix={suffix} />
            </p>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
