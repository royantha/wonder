'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, MapPin, Sparkles, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EventCategory, CATEGORY_INFO, CATEGORY_COLORS } from '@/lib/types'

interface OnboardingProps {
  onComplete: (categories: EventCategory[]) => void
}

const screens = [
  {
    icon: MapPin,
    title: 'Discover Hidden Gems',
    description: 'Find unique experiences happening around Edinburgh tonight. From secret gigs to pop-up events.',
  },
  {
    icon: Sparkles,
    title: 'Personalized For You',
    description: 'Tell us what excites you, and we\'ll surface the experiences that match your vibe.',
  },
  {
    icon: Clock,
    title: 'Plan Your Night',
    description: 'Build the perfect evening with our smart itinerary planner. Walking directions included.',
  },
]

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentScreen, setCurrentScreen] = useState(0)
  const [selectedCategories, setSelectedCategories] = useState<EventCategory[]>([])

  const handleNext = () => {
    if (currentScreen < 3) {
      setCurrentScreen(currentScreen + 1)
    }
  }

  const handleCategoryToggle = (category: EventCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    )
  }

  const handleFinish = () => {
    onComplete(selectedCategories.length > 0 ? selectedCategories : Object.keys(CATEGORY_INFO) as EventCategory[])
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#0A0A0A]">
      {/* Progress dots */}
      <div className="flex justify-center gap-2 pt-12 pb-8">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentScreen
                ? 'w-8 bg-[#00FFD1]'
                : index < currentScreen
                ? 'w-2 bg-[#00FFD1]/60'
                : 'w-2 bg-[#3A3A3A]'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {currentScreen < 3 ? (
          <motion.div
            key={currentScreen}
            className="flex flex-1 flex-col items-center justify-center px-8"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            {/* Icon */}
            <div className="relative mb-8">
              <div className="absolute inset-0 blur-2xl bg-[#00FFD1]/20 rounded-full scale-150" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#1A1A1A] border border-[#3A3A3A]">
                {(() => {
                  const Icon = screens[currentScreen].icon
                  return <Icon className="h-12 w-12 text-[#00FFD1]" />
                })()}
              </div>
            </div>

            {/* Content */}
            <h2 className="font-serif text-3xl text-center text-[#FAFAFA] mb-4">
              {screens[currentScreen].title}
            </h2>
            <p className="text-center text-[#FAFAFA]/60 max-w-xs leading-relaxed">
              {screens[currentScreen].description}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="categories"
            className="flex flex-1 flex-col px-6"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="font-serif text-3xl text-center text-[#FAFAFA] mb-2">
              What excites you?
            </h2>
            <p className="text-center text-[#FAFAFA]/60 mb-8">
              Select all that apply
            </p>

            <div className="grid grid-cols-2 gap-3 max-w-md mx-auto w-full">
              {(Object.entries(CATEGORY_INFO) as [EventCategory, typeof CATEGORY_INFO[EventCategory]][]).map(
                ([key, { label, emoji }]) => {
                  const color = CATEGORY_COLORS[key]
                  return (
                    <button
                      key={key}
                      onClick={() => handleCategoryToggle(key)}
                      className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 ${
                        selectedCategories.includes(key)
                          ? 'border-[#00FFD1] bg-[#00FFD1]/10'
                          : 'border-[#3A3A3A] bg-[#1A1A1A] hover:border-[#00FFD1]/50'
                      }`}
                    >
                      <span className="text-lg">{emoji}</span>
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-sm text-[#FAFAFA]">{label}</span>
                    </button>
                  )
                }
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom action */}
      <div className="p-6 pb-12">
        {currentScreen < 3 ? (
          <Button
            onClick={handleNext}
            className="w-full h-14 bg-[#00FFD1] text-[#0A0A0A] hover:bg-[#00FFD1]/90 font-medium text-base rounded-xl"
          >
            Continue
            <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
        ) : (
          <Button
            onClick={handleFinish}
            className="w-full h-14 bg-[#00FFD1] text-[#0A0A0A] hover:bg-[#00FFD1]/90 font-medium text-base rounded-xl"
          >
            Let&apos;s Explore
            <Sparkles className="ml-2 h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  )
}
