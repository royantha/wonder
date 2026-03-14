'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, Ticket } from 'lucide-react'
import { Event, Plan, PlanStop, CategoryScores, CATEGORY_COLORS, SEED_EVENTS } from '@/lib/types'
import { Button } from '@/components/ui/button'

interface PlanMyNightModalProps {
  isOpen: boolean
  onClose: () => void
  events: Event[]
  categoryScores: CategoryScores
  savedEvents: string[]
  onSaveEvent: (eventId: string) => void
  onShowRoute: (stops: PlanStop[]) => void
}

const EXAMPLE_PROMPTS = [
  { emoji: '🎭', text: 'Cultural evening ending with live music' },
  { emoji: '😂', text: 'Comedy first then somewhere to dance' },
  { emoji: '🎲', text: 'Surprise me — something only Edinburgh has' },
]

const LOADING_MESSAGES = [
  'Reading what you\'re in the mood for...',
  'Scanning tonight\'s Edinburgh...',
  'Mapping the best route between venues...',
  'Finding you a bar stop in between...',
  'Almost ready...',
]

type ModalState = 'input' | 'loading' | 'results'

export function PlanMyNightModal({
  isOpen,
  onClose,
  events,
  categoryScores,
  savedEvents,
  onSaveEvent,
  onShowRoute,
}: PlanMyNightModalProps) {
  const [state, setState] = useState<ModalState>('input')
  const [prompt, setPrompt] = useState('')
  const [plan, setPlan] = useState<Plan | null>(null)
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0)

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setState('input')
      setPrompt('')
      setPlan(null)
      setLoadingMessageIndex(0)
    }
  }, [isOpen])

  // Rotate loading messages
  useEffect(() => {
    if (state !== 'loading') return
    
    const interval = setInterval(() => {
      setLoadingMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length)
    }, 1500)

    return () => clearInterval(interval)
  }, [state])

  const handleBuildNight = async () => {
    if (!prompt.trim()) return
    
    setState('loading')
    
    try {
      const response = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          events: SEED_EVENTS,
          categoryScores
        })
      })

      const planData = await response.json()

      // Enrich event stops with full event data
      planData.stops = planData.stops.map((stop: PlanStop) => {
        if (stop.type === 'event') {
          const event = SEED_EVENTS.find(e => e.id === stop.eventId)
          return { ...stop, event }
        }
        return stop
      })

      setPlan(planData)
      setState('results')
    } catch {
      // On error, show fallback
      setState('input')
    }
  }

  const handleShowRoute = () => {
    if (plan) {
      onShowRoute(plan.stops)
      onClose()
    }
  }

  const handlePlanAgain = () => {
    setState('input')
    setPrompt('')
    setPlan(null)
  }

  // Calculate total cost
  const totalCost = useMemo(() => {
    if (!plan) return 0
    return plan.stops.reduce((sum, stop) => {
      if (stop.type === 'event' && stop.event) {
        const priceMatch = stop.event.price.match(/£(\d+)/)
        return sum + (priceMatch ? parseInt(priceMatch[1]) : 0)
      }
      return sum
    }, 0)
  }, [plan])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-x-4 top-8 bottom-8 z-50 flex flex-col bg-[#141414] border border-[#2A2A2A] rounded-2xl overflow-hidden max-w-[600px] mx-auto"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#2A2A2A] text-[#888] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Loading bar */}
            {state === 'loading' && (
              <motion.div
                className="absolute top-0 left-0 right-0 h-1 bg-[#00FFD1]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ transformOrigin: 'left' }}
              />
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {state === 'input' && (
                <InputState
                  prompt={prompt}
                  setPrompt={setPrompt}
                  onBuild={handleBuildNight}
                />
              )}

              {state === 'loading' && (
                <LoadingState message={LOADING_MESSAGES[loadingMessageIndex]} />
              )}

              {state === 'results' && plan && (
                <ResultsState
                  plan={plan}
                  totalCost={totalCost}
                  savedEvents={savedEvents}
                  onSaveEvent={onSaveEvent}
                  onShowRoute={handleShowRoute}
                  onPlanAgain={handlePlanAgain}
                />
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function InputState({
  prompt,
  setPrompt,
  onBuild,
}: {
  prompt: string
  setPrompt: (p: string) => void
  onBuild: () => void
}) {
  return (
    <div className="p-6 pt-12">
      <h2 className="font-serif text-[26px] font-bold text-[#00FFD1] mb-2">
        Plan My Night
      </h2>
      <p className="text-[#888] text-sm font-sans mb-6">
        Tell me what kind of night you want
      </p>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. I want to start with a comedy night then hit a club after... or take me on a cultural evening ending with live music... or surprise me with something weird and Edinburgh"
        className="w-full min-h-[120px] bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-4 font-serif text-base text-white placeholder:text-[#444] focus:outline-none focus:border-[#00FFD1] resize-none"
      />

      {/* Example chips */}
      <div className="flex flex-wrap gap-2 mt-4 mb-6">
        {EXAMPLE_PROMPTS.map((example, i) => (
          <button
            key={i}
            onClick={() => setPrompt(example.text)}
            className="px-3 py-1.5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-full text-xs text-[#888] font-sans hover:border-[#00FFD1] hover:text-white transition-colors"
          >
            {example.emoji} {example.text}
          </button>
        ))}
      </div>

      <Button
        onClick={onBuild}
        disabled={!prompt.trim()}
        className="w-full h-12 bg-[#00FFD1] text-[#0A0A0A] font-serif font-bold text-base rounded-xl hover:bg-[#00FFD1]/90 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Build my night →
      </Button>
    </div>
  )
}

function LoadingState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6">
      {/* Edinburgh skyline SVG */}
      <svg
        width="200"
        height="80"
        viewBox="0 0 200 80"
        fill="none"
        className="mb-8 opacity-30"
      >
        {/* Simplified Edinburgh skyline */}
        <path
          d="M0 80 L0 50 L10 50 L10 40 L20 40 L20 30 L30 30 L30 45 L40 45 L40 25 L45 20 L50 25 L50 45 L55 45 L55 35 L65 35 L65 20 L70 15 L75 20 L75 35 L85 35 L85 55 L95 55 L95 30 L100 25 L105 30 L105 55 L115 55 L115 40 L125 40 L125 60 L135 60 L135 45 L145 45 L145 30 L150 25 L155 30 L155 50 L165 50 L165 35 L175 35 L175 55 L185 55 L185 45 L195 45 L195 60 L200 60 L200 80 Z"
          fill="#2A2A2A"
        />
        {/* Castle */}
        <rect x="60" y="10" width="20" height="25" fill="#2A2A2A" />
        <polygon points="70,0 60,10 80,10" fill="#2A2A2A" />
      </svg>

      <motion.p
        key={message}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#888] text-[15px] font-sans italic text-center"
      >
        {message}
      </motion.p>
    </div>
  )
}

function ResultsState({
  plan,
  totalCost,
  savedEvents,
  onSaveEvent,
  onShowRoute,
  onPlanAgain,
}: {
  plan: Plan
  totalCost: number
  savedEvents: string[]
  onSaveEvent: (eventId: string) => void
  onShowRoute: () => void
  onPlanAgain: () => void
}) {
  return (
    <div className="p-6 pt-8">
      {/* Headline */}
      <h2 className="font-serif text-[22px] font-bold text-[#00FFD1] mb-1">
        {plan.headline}
      </h2>
      <p className="text-[#888] text-xs font-sans uppercase tracking-wider mb-6">
        Your evening
      </p>

      {/* Timeline */}
      <div className="relative pl-10 pb-6">
        {/* Vertical dashed line */}
        <div 
          className="absolute left-[13px] top-4 bottom-4 w-0 border-l-2 border-dashed border-[#00FFD1]/40"
        />

        <div className="space-y-4">
          {plan.stops.map((stop, index) => (
            <StopCard
              key={index}
              stop={stop}
              index={index}
              isLast={index === plan.stops.length - 1}
              savedEvents={savedEvents}
              onSaveEvent={onSaveEvent}
            />
          ))}
        </div>
      </div>

      {/* Total cost */}
      <div className="flex items-center justify-between py-4 border-t border-[#2A2A2A] mb-4">
        <span className="text-[#888] text-sm font-sans">Estimated spend</span>
        <span className="font-serif font-bold text-[#F5F5F5]">
          {totalCost > 0 ? `£${totalCost}` : 'Free night!'}
        </span>
      </div>

      {/* Buttons */}
      <Button
        onClick={onShowRoute}
        className="w-full h-12 bg-[#00FFD1] text-[#0A0A0A] font-serif font-bold text-[15px] rounded-xl hover:bg-[#00FFD1]/90 mb-2"
      >
        Show route on map →
      </Button>
      <Button
        onClick={onPlanAgain}
        variant="outline"
        className="w-full h-12 bg-transparent border border-[#2A2A2A] text-[#888] font-serif text-[15px] rounded-xl hover:bg-[#1C1C1C] hover:text-white"
      >
        Plan a different night →
      </Button>
    </div>
  )
}

function StopCard({
  stop,
  index,
  isLast,
  savedEvents,
  onSaveEvent,
}: {
  stop: PlanStop
  index: number
  isLast: boolean
  savedEvents: string[]
  onSaveEvent: (eventId: string) => void
}) {
  const isBarStop = stop.type === 'bar'
  const event = stop.type === 'event' ? stop.event : null
  const isSaved = event ? savedEvents.includes(event.id) : false

  return (
    <div className="relative">
      {/* Numbered circle */}
      <div className="absolute -left-10 top-0 w-7 h-7 rounded-full bg-[#00FFD1] flex items-center justify-center text-[#0A0A0A] font-bold text-sm">
        {index + 1}
      </div>

      {/* Card */}
      <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl p-4">
        {/* Arrival time */}
        <p className="text-[#00FFD1] text-xs font-sans font-bold mb-1">
          {stop.arrivalTime}
        </p>

        {isBarStop ? (
          <>
            {/* Bar stop */}
            <h3 className="font-serif text-lg text-white font-bold mb-1">
              {stop.name}
            </h3>
            <p className="text-[#888] text-sm font-sans mb-2">
              {stop.address}
            </p>
            <span className="inline-block px-2 py-0.5 bg-[#FFB347] text-[#0A0A0A] text-xs font-sans rounded-full mb-2">
              🍺 Bar stop
            </span>
            <p className="text-[#888] text-xs font-sans">
              {stop.description}
            </p>
          </>
        ) : event ? (
          <>
            {/* Event stop */}
            <h3 className="font-serif text-lg text-white font-bold mb-1">
              {event.name}
            </h3>
            <p className="text-[#888] text-sm font-sans mb-2">
              {event.venue}
            </p>
            <div className="flex items-center gap-2 mb-2">
              <span 
                className="inline-block px-2 py-0.5 text-xs font-sans rounded-full"
                style={{ 
                  backgroundColor: `${CATEGORY_COLORS[event.category]}20`,
                  color: CATEGORY_COLORS[event.category]
                }}
              >
                {event.category}
              </span>
              <span className="text-[#888] text-xs font-sans">
                {event.price}
              </span>
            </div>
            <p className="text-[#888] text-xs font-sans mb-3">
              {event.description}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSaveEvent(event.id)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-sans transition-colors ${
                  isSaved 
                    ? 'bg-[#FF2D78]/20 text-[#FF2D78]' 
                    : 'bg-[#2A2A2A] text-[#888] hover:text-white'
                }`}
              >
                <Heart className={`h-3 w-3 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save this'}
              </button>
              {event.price !== 'Free' && (
                <button className="flex items-center gap-1 px-3 py-1.5 bg-[#FFB300] text-[#0A0A0A] rounded-lg text-xs font-sans font-medium hover:bg-[#FFB300]/90">
                  <Ticket className="h-3 w-3" />
                  Get Tickets →
                </button>
              )}
            </div>
          </>
        ) : null}
      </div>

      {/* Transition note */}
      {!isLast && stop.transition && (
        <p className="mt-2 ml-2 text-[#666] text-xs font-sans italic">
          {stop.transition}
        </p>
      )}
    </div>
  )
}
