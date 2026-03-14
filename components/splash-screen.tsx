'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface SplashScreenProps {
  onComplete: () => void
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<'drawing' | 'reveal' | 'fade'>('drawing')

  useEffect(() => {
    const timer1 = setTimeout(() => setPhase('reveal'), 1200)
    const timer2 = setTimeout(() => setPhase('fade'), 2200)
    const timer3 = setTimeout(() => onComplete(), 2800)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
    }
  }, [onComplete])

  return (
    <AnimatePresence>
      {phase !== 'fade' && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0A0A]"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Animated W logo */}
          <motion.div
            className="relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="absolute inset-0 blur-xl bg-[#00FFD1]/30 rounded-full scale-150" />
            <svg
              width="120"
              height="120"
              viewBox="0 0 80 80"
              fill="none"
              className="relative z-10"
            >
              <motion.path
                d="M10 20L25 60L40 35L55 60L70 20"
                stroke="#00FFD1"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, ease: 'easeInOut' }}
              />
            </svg>
          </motion.div>

          {/* Brand name */}
          <motion.div
            className="mt-6 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={phase === 'reveal' ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <span className="font-serif text-3xl text-[#FAFAFA]">Wonder</span>
          </motion.div>

          {/* Tagline */}
          <motion.p
            className="mt-2 text-sm text-[#FAFAFA]/50"
            initial={{ opacity: 0 }}
            animate={phase === 'reveal' ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Edinburgh after dark
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
