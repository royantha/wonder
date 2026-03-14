'use client'

import { useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { Clock, MapPin, Plus, ChevronDown, ChevronUp, Heart } from 'lucide-react'
import { Event, CATEGORY_INFO, CATEGORY_COLORS } from '@/lib/types'
import { Button } from '@/components/ui/button'

interface EventPanelProps {
  events: Event[]
  selectedEventId: string | null
  onEventSelect: (eventId: string) => void
  onAddToItinerary: (eventId: string) => void
  onSaveEvent: (eventId: string) => void
  savedEventIds: string[]
  plannedEventIds: string[]
}

type PanelState = 'collapsed' | 'peek' | 'expanded'

export function EventPanel({
  events,
  selectedEventId,
  onEventSelect,
  onAddToItinerary,
  onSaveEvent,
  savedEventIds,
  plannedEventIds,
}: EventPanelProps) {
  const [panelState, setPanelState] = useState<PanelState>('peek')
  const constraintsRef = useRef(null)
  const y = useMotionValue(0)
  
  const selectedEvent = events.find((e) => e.id === selectedEventId)

  const getSnapPoint = (state: PanelState) => {
    switch (state) {
      case 'collapsed':
        return 'calc(100% - 80px)'
      case 'peek':
        return 'calc(100% - 280px)'
      case 'expanded':
        return '10%'
    }
  }

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = info.velocity.y
    const offset = info.offset.y

    if (velocity > 500 || offset > 100) {
      // Dragging down
      if (panelState === 'expanded') setPanelState('peek')
      else if (panelState === 'peek') setPanelState('collapsed')
    } else if (velocity < -500 || offset < -100) {
      // Dragging up
      if (panelState === 'collapsed') setPanelState('peek')
      else if (panelState === 'peek') setPanelState('expanded')
    }
  }

  const togglePanel = () => {
    if (panelState === 'collapsed') setPanelState('peek')
    else if (panelState === 'peek') setPanelState('expanded')
    else setPanelState('peek')
  }

  const opacity = useTransform(y, [-200, 0, 200], [1, 1, 0.5])

  return (
    <motion.div
      ref={constraintsRef}
      className="fixed left-0 right-0 bottom-0 z-30 flex flex-col bg-[#1A1A1A] rounded-t-3xl shadow-2xl"
      style={{ opacity }}
      initial={{ y: 'calc(100% - 280px)' }}
      animate={{ y: getSnapPoint(panelState) }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
    >
      {/* Drag handle */}
      <button
        onClick={togglePanel}
        className="flex justify-center py-3 cursor-grab active:cursor-grabbing"
      >
        <div className="h-1 w-12 rounded-full bg-[#3A3A3A]" />
      </button>

      {/* Header */}
      <div className="flex items-center justify-between px-6 pb-4">
        <div>
          <h2 className="font-serif text-xl text-[#FAFAFA]">Tonight in Edinburgh</h2>
          <p className="text-sm text-[#FAFAFA]/60">{events.length} experiences nearby</p>
        </div>
        <button onClick={togglePanel} className="text-[#FAFAFA]/60">
          {panelState === 'expanded' ? (
            <ChevronDown className="h-6 w-6" />
          ) : (
            <ChevronUp className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {selectedEvent ? (
          <SelectedEventCard
            event={selectedEvent}
            onAddToItinerary={onAddToItinerary}
            onSaveEvent={onSaveEvent}
            isInItinerary={plannedEventIds.includes(selectedEvent.id)}
            isSaved={savedEventIds.includes(selectedEvent.id)}
            onClose={() => onEventSelect('')}
          />
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onClick={() => onEventSelect(event.id)}
                isInItinerary={plannedEventIds.includes(event.id)}
                isSaved={savedEventIds.includes(event.id)}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function EventCard({
  event,
  onClick,
  isInItinerary,
  isSaved,
}: {
  event: Event
  onClick: () => void
  isInItinerary: boolean
  isSaved: boolean
}) {
  const categoryInfo = CATEGORY_INFO[event.category]
  const color = CATEGORY_COLORS[event.category]

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-4 rounded-xl bg-[#0A0A0A] border border-[#3A3A3A] hover:border-[#00FFD1]/50 transition-colors"
    >
      <div className="flex items-start gap-3">
        <div
          className="mt-1 h-3 w-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: color }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium text-[#FAFAFA] truncate">{event.name}</h3>
            {isInItinerary && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#00FFD1]/20 text-[#00FFD1]">
                Planned
              </span>
            )}
            {isSaved && (
              <Heart className="h-3 w-3 text-[#FF2D78] fill-current" />
            )}
          </div>
          <p className="text-sm text-[#FAFAFA]/60 truncate">{event.venue}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-[#FAFAFA]/40">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {event.time}
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-xs"
              style={{
                backgroundColor: `${color}20`,
                color: color,
              }}
            >
              {categoryInfo?.label || event.category}
            </span>
            <span className="text-[#FAFAFA]/60">{event.price}</span>
          </div>
        </div>
      </div>
    </button>
  )
}

function SelectedEventCard({
  event,
  onAddToItinerary,
  onSaveEvent,
  isInItinerary,
  isSaved,
  onClose,
}: {
  event: Event
  onAddToItinerary: (id: string) => void
  onSaveEvent: (id: string) => void
  isInItinerary: boolean
  isSaved: boolean
  onClose: () => void
}) {
  const categoryInfo = CATEGORY_INFO[event.category]
  const color = CATEGORY_COLORS[event.category]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-2xl bg-[#0A0A0A] border border-[#3A3A3A]"
    >
      <button
        onClick={onClose}
        className="text-sm text-[#FAFAFA]/60 hover:text-[#FAFAFA] mb-4"
      >
        &larr; Back to all events
      </button>

      <div className="flex items-center gap-2 mb-3">
        <div
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="text-sm text-[#FAFAFA]/60">{categoryInfo?.label || event.category}</span>
      </div>

      <h3 className="font-serif text-2xl text-[#FAFAFA] mb-2">{event.name}</h3>

      <div className="flex items-center gap-2 text-sm text-[#FAFAFA]/60 mb-2">
        <MapPin className="h-4 w-4" />
        <span>{event.venue}</span>
        <span className="text-[#FAFAFA]/40">· {event.neighbourhood}</span>
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm text-[#FAFAFA]/60">
        <span className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {event.time}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[#00FFD1]/20 text-[#00FFD1] text-xs">
          {event.price}
        </span>
      </div>

      <p className="text-[#FAFAFA]/80 leading-relaxed mb-6">{event.description}</p>

      <div className="flex gap-3">
        <button
          onClick={() => onSaveEvent(event.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors ${
            isSaved
              ? 'bg-[#FF2D78]/20 text-[#FF2D78]'
              : 'bg-[#2A2A2A] text-[#888] hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          {isSaved ? 'Saved' : 'Save'}
        </button>
        
        <Button
          onClick={() => onAddToItinerary(event.id)}
          disabled={isInItinerary}
          className={`flex-1 h-10 rounded-xl font-medium ${
            isInItinerary
              ? 'bg-[#00FFD1]/20 text-[#00FFD1] cursor-not-allowed'
              : 'bg-[#00FFD1] text-[#0A0A0A] hover:bg-[#00FFD1]/90'
          }`}
        >
          {isInItinerary ? (
            'Added to your night'
          ) : (
            <>
              <Plus className="mr-2 h-5 w-5" />
              Add to my night
            </>
          )}
        </Button>
      </div>
    </motion.div>
  )
}
