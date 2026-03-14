'use client'

import { useState, useCallback, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { WonderMap } from '@/components/wonder-map'
import { Header } from '@/components/header'
import { CategoryFilter } from '@/components/category-filter'
import { EventPanel } from '@/components/event-panel'
import { PlanMyNightModal } from '@/components/plan-my-night-modal'
import { Onboarding } from '@/components/onboarding'
import { useLocalStorage } from '@/hooks/use-local-storage'
import {
  Event,
  EventCategory,
  UserPreferences,
  DEFAULT_PREFERENCES,
  PlanStop,
  SEED_EVENTS,
  DEFAULT_CATEGORY_SCORES
} from '@/lib/types'

export default function WonderApp() {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false)
  const [routeStops, setRouteStops] = useState<PlanStop[] | undefined>(undefined)
  const [showSavedOnly, setShowSavedOnly] = useState(false)

  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    'wonder-preferences',
    DEFAULT_PREFERENCES
  )

  // Always use all 35 seed events — no API dependency for events
  const events: Event[] = SEED_EVENTS

  // ─── ONBOARDING ──────────────────────────────────────────────────────
  const handleOnboardingComplete = useCallback((selectedCategories: EventCategory[]) => {
    setPreferences(prev => {
      const newScores = { ...DEFAULT_CATEGORY_SCORES }
      // Boost scores for selected categories to HIGH tier (>= 0.7)
      selectedCategories.forEach(cat => {
        newScores[cat] = Math.min(1.0, (newScores[cat] ?? 0.5) + 0.3)
      })
      return {
        ...prev,
        hasCompletedOnboarding: true,
        categories: selectedCategories,
        categoryScores: newScores
      }
    })
  }, [setPreferences])

  // ─── CATEGORY FILTER ─────────────────────────────────────────────────
  const handleCategoryToggle = useCallback((category: EventCategory) => {
    setPreferences(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }))
  }, [setPreferences])

  // ─── SAVE EVENT ──────────────────────────────────────────────────────
  const handleSaveEvent = useCallback((eventId: string) => {
    const event = SEED_EVENTS.find(e => e.id === eventId)
    if (!event) return

    setPreferences(prev => {
      const isSaved = prev.savedEvents.includes(eventId)
      const newSavedEvents = isSaved
        ? prev.savedEvents.filter(id => id !== eventId)
        : [...prev.savedEvents, eventId]

      const newScores = { ...prev.categoryScores }
      if (!isSaved) {
        // Saving an event boosts that category toward HIGH tier
        newScores[event.category] = Math.min(1.0, (newScores[event.category] ?? 0.5) + 0.15)
      }

      return { ...prev, savedEvents: newSavedEvents, categoryScores: newScores }
    })
  }, [setPreferences])

  // ─── ROUTE ───────────────────────────────────────────────────────────
  const handleShowRoute = useCallback((stops: PlanStop[]) => {
    setRouteStops(stops)
  }, [])

  const handleClearRoute = useCallback(() => {
    setRouteStops(undefined)
  }, [])

  // ─── FILTERED EVENTS ─────────────────────────────────────────────────
  // When no category filters active, show ALL events
  const filteredEvents = useMemo(() => {
    if (preferences.categories.length === 0) return events
    return events.filter(e => preferences.categories.includes(e.category))
  }, [events, preferences.categories])

  // ─── SHOW ONBOARDING ─────────────────────────────────────────────────
  if (!preferences.hasCompletedOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0A0A0A]">

      {/* Map — fills entire screen behind everything */}
      <div className="absolute inset-0">
        <WonderMap
          events={filteredEvents}
          selectedEventId={selectedEventId}
          onEventSelect={id => {
            setSelectedEventId(id)
            handleClearRoute()
          }}
          categoryScores={preferences.categoryScores ?? DEFAULT_CATEGORY_SCORES}
          savedEventIds={preferences.savedEvents}
          showSavedOnly={showSavedOnly}
          routeStops={routeStops}
        />
      </div>

      {/* Header */}
      <Header onOpenPlan={() => setIsPlanModalOpen(true)} />

      {/* Category + Saved filter bar */}
      <CategoryFilter
        selectedCategories={preferences.categories}
        onToggle={handleCategoryToggle}
        showSavedOnly={showSavedOnly}
        onToggleSaved={() => setShowSavedOnly(prev => !prev)}
        savedCount={preferences.savedEvents.length}
      />

      {/* Event detail panel — slides in from right on pin click */}
      <EventPanel
        events={filteredEvents}
        selectedEventId={selectedEventId}
        onEventSelect={setSelectedEventId}
        onAddToItinerary={(id) => {
          const event = SEED_EVENTS.find(e => e.id === id)
          if (!event) return
          setPreferences(prev => ({
            ...prev,
            plannedNight: prev.plannedNight.includes(id)
              ? prev.plannedNight
              : [...prev.plannedNight, id]
          }))
        }}
        onSaveEvent={handleSaveEvent}
        savedEventIds={preferences.savedEvents}
        plannedEventIds={preferences.plannedNight}
      />

      {/* Plan My Night modal */}
      <AnimatePresence>
        <PlanMyNightModal
          isOpen={isPlanModalOpen}
          onClose={() => setIsPlanModalOpen(false)}
          events={events}
          categoryScores={preferences.categoryScores ?? DEFAULT_CATEGORY_SCORES}
          savedEvents={preferences.savedEvents}
          onSaveEvent={handleSaveEvent}
          onShowRoute={handleShowRoute}
        />
      </AnimatePresence>
    </main>
  )
}
