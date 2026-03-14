'use client'

import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { EventCategory, CATEGORY_INFO } from '@/lib/types'

interface CategoryFilterProps {
  selectedCategories: EventCategory[]
  onToggle: (category: EventCategory) => void
  showSavedOnly: boolean
  onToggleSaved: () => void
  savedCount: number
}

export function CategoryFilter({
  selectedCategories,
  onToggle,
  showSavedOnly,
  onToggleSaved,
  savedCount
}: CategoryFilterProps) {
  const categories = Object.entries(CATEGORY_INFO) as [EventCategory, typeof CATEGORY_INFO[EventCategory]][]

  return (
    <div className="fixed top-16 left-0 right-0 z-20 pointer-events-none">
      <div className="px-4 py-2">
        <motion.div
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide pointer-events-auto"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {/* Saved Events chip — always first */}
          <button
            onClick={onToggleSaved}
            className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all border ${
              showSavedOnly
                ? 'bg-[#FF6B6B]/15 border-[#FF6B6B]'
                : 'bg-[#1A1A1A]/80 backdrop-blur-sm border-[#3A3A3A]/50 opacity-70 hover:opacity-100'
            }`}
          >
            <Heart
              className="h-3 w-3"
              style={{ color: showSavedOnly ? '#FF6B6B' : '#888888' }}
              fill={showSavedOnly ? '#FF6B6B' : 'none'}
            />
            <span
              className="text-sm"
              style={{ color: showSavedOnly ? '#FF6B6B' : '#FAFAFA' }}
            >
              Saved
              {savedCount > 0 && (
                <span
                  className="ml-1 text-xs px-1.5 py-0.5 rounded-full"
                  style={{
                    background: showSavedOnly ? '#FF6B6B' : '#3A3A3A',
                    color: showSavedOnly ? '#0A0A0A' : '#FAFAFA'
                  }}
                >
                  {savedCount}
                </span>
              )}
            </span>
          </button>

          {/* Divider */}
          <div className="w-px bg-[#2A2A2A] self-stretch mx-1" />

          {/* Category chips */}
          {categories.map(([key, { label, color }]) => {
            const isSelected = selectedCategories.includes(key)
            return (
              <button
                key={key}
                onClick={() => onToggle(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-[#1A1A1A] border-2'
                    : 'bg-[#1A1A1A]/80 backdrop-blur-sm border-[#3A3A3A]/50 opacity-60 hover:opacity-100'
                }`}
                style={{ borderColor: isSelected ? color : undefined }}
              >
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-sm text-[#FAFAFA]">{label}</span>
              </button>
            )
          })}
        </motion.div>
      </div>
    </div>
  )
}
