'use client'
import { motion, useScroll, useTransform } from 'framer-motion'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2px] z-[9998] pointer-events-none origin-left"
      style={{
        scaleX,
        background: '#50CBD4',
        transformOrigin: '0% 50%',
      }}
    />
  )
}
