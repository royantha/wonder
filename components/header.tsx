'use client'

import { motion } from 'framer-motion'
import { User } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface HeaderProps {
  onOpenPlan: () => void
}

export function Header({ onOpenPlan }: HeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 pointer-events-none">
      <div className="flex items-center justify-between p-4">
        {/* Logo */}
        <div className="pointer-events-auto">
          <div className="flex items-center gap-2">
            <svg
              width="32"
              height="32"
              viewBox="0 0 80 80"
              fill="none"
              className="text-[#00FFD1]"
            >
              <path
                d="M10 20L25 60L40 35L55 60L70 20"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-serif text-xl text-[#FAFAFA]">Wonder</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <motion.button
            onClick={onOpenPlan}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="h-10 px-4 rounded-full bg-[#00FFD1] text-[#0A0A0A] font-serif font-bold text-sm flex items-center gap-1.5 hover:bg-[#00FFD1]/90 transition-colors"
          >
            Plan My Night ✨
          </motion.button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full bg-[#1A1A1A]/80 backdrop-blur-sm border border-[#3A3A3A] text-[#FAFAFA]/80 hover:text-[#FAFAFA] hover:bg-[#1A1A1A]"
          >
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
