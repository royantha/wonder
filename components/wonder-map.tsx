'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Event, CATEGORY_COLORS, CategoryScores, PlanStop, SEED_EVENTS } from '@/lib/types'

interface WonderMapProps {
  events: Event[]
  selectedEventId: string | null
  onEventSelect: (eventId: string) => void
  categoryScores: CategoryScores
  savedEventIds: string[]
  showSavedOnly: boolean
  routeStops?: PlanStop[]
}

const EDINBURGH_CENTER: [number, number] = [-3.1883, 55.9533]

// THREE GLOW TIERS — high / medium / low
// Score >= 0.7  → HIGH   → blazing, unmissable
// Score >= 0.4  → MEDIUM → visible, moderate glow
// Score < 0.4   → LOW    → dim, barely there
function getPinStyles(score: number) {
  if (score >= 0.7) {
    // HIGH — user loves this category
    return {
      size: 24,
      glowSize: 50,
      glowSpread: 28,
      opacity: 1.0,
      pulseSpeed: 1.0,
      pulse: true,
      tier: 'high'
    }
  }
  if (score >= 0.4) {
    // MEDIUM — could be of interest
    return {
      size: 14,
      glowSize: 16,
      glowSpread: 7,
      opacity: 0.65,
      pulseSpeed: 2.5,
      pulse: true,
      tier: 'medium'
    }
  }
  // LOW — not very relevant
  return {
    size: 7,
    glowSize: 2,
    glowSpread: 1,
    opacity: 0.2,
    pulseSpeed: 0,
    pulse: false,
    tier: 'low'
  }
}

export function WonderMap({
  events,
  selectedEventId,
  onEventSelect,
  categoryScores,
  savedEventIds,
  showSavedOnly,
  routeStops
}: WonderMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])
  const routeMarkersRef = useRef<mapboxgl.Marker[]>([])
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null)
  const scoresRef = useRef<CategoryScores>(categoryScores)
  const mapLoadedRef = useRef(false)
  const [locationDenied, setLocationDenied] = useState(false)

  // Keep scores ref in sync
  useEffect(() => {
    scoresRef.current = categoryScores
  }, [categoryScores])

  // ─── RENDER ALL EVENT PINS ───────────────────────────────────────────
  const renderAllPins = useCallback((map: mapboxgl.Map) => {
    // Remove existing markers
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    // Remove injected keyframe styles
    document.querySelectorAll('[data-wonder-style]').forEach(el => el.remove())

    // Determine which events to show
    const eventsToShow = showSavedOnly
      ? events.filter(e => savedEventIds.includes(e.id))
      : events

    eventsToShow.forEach(event => {
      const score = scoresRef.current?.[event.category] ?? 0.5
      const colour = CATEGORY_COLORS[event.category] ?? '#00FFD1'
      const styles = getPinStyles(score)

      // Inject unique keyframe per pin
      if (styles.pulse) {
        const styleEl = document.createElement('style')
        styleEl.setAttribute('data-wonder-style', event.id)
        styleEl.textContent = `
          @keyframes wonder_pulse_${event.id} {
            0%   { box-shadow: 0 0 ${styles.glowSize}px ${styles.glowSpread}px ${colour}; }
            100% { box-shadow: 0 0 ${styles.glowSize * 2.2}px ${styles.glowSpread * 2}px ${colour}; }
          }
        `
        document.head.appendChild(styleEl)
      }

      const el = document.createElement('div')
      el.setAttribute('data-event-id', event.id)
      el.setAttribute('data-tier', styles.tier)
      el.style.width = styles.size + 'px'
      el.style.height = styles.size + 'px'
      el.style.borderRadius = '50%'
      el.style.background = colour
      el.style.boxShadow = `0 0 ${styles.glowSize}px ${styles.glowSpread}px ${colour}`
      el.style.opacity = String(styles.opacity)
      el.style.cursor = 'pointer'
      el.style.pointerEvents = 'all'
      el.style.position = 'relative'
      el.style.zIndex = styles.tier === 'high' ? '20' : styles.tier === 'medium' ? '15' : '10'
      el.style.transition = 'transform 0.15s ease'

      if (styles.pulse) {
        el.style.animation = `wonder_pulse_${event.id} ${styles.pulseSpeed}s ease-in-out infinite alternate`
      }

      // Saved indicator — small coral ring around saved pins
      if (savedEventIds.includes(event.id)) {
        el.style.outline = '2px solid #FF6B6B'
        el.style.outlineOffset = '2px'
      }

      el.addEventListener('click', function (e) {
        e.stopPropagation()
        this.style.transform = 'scale(1.5)'
        const self = this
        setTimeout(() => { self.style.transform = 'scale(1.0)' }, 200)
        onEventSelect(event.id)
      })

      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([event.lng, event.lat])
        .addTo(map)

      markersRef.current.push(marker)
    })
  }, [events, onEventSelect, savedEventIds, showSavedOnly])

  // ─── REQUEST GEOLOCATION & SHOW USER ON MAP ──────────────────────────
  const requestLocation = useCallback((map: mapboxgl.Map) => {
    if (!navigator.geolocation) return

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords

        // Remove old user marker if any
        if (userMarkerRef.current) {
          userMarkerRef.current.remove()
        }

        // Build a distinctive "you are here" dot
        const el = document.createElement('div')
        el.style.cssText = `
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #4A90E2;
          border: 3px solid #ffffff;
          box-shadow: 0 0 0 4px rgba(74,144,226,0.35), 0 0 20px 6px rgba(74,144,226,0.4);
          cursor: default;
          pointer-events: none;
          position: relative;
          z-index: 30;
        `

        userMarkerRef.current = new mapboxgl.Marker({ element: el, anchor: 'center' })
          .setLngLat([longitude, latitude])
          .addTo(map)

        // Fly to user location
        map.flyTo({
          center: [longitude, latitude],
          zoom: 14,
          duration: 1500
        })
      },
      (_err) => {
        // Permission denied or unavailable — stay on Edinburgh centre
        setLocationDenied(true)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  // ─── INITIALISE MAP ──────────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || ''

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: EDINBURGH_CENTER,
      zoom: 13,
      attributionControl: false,
    })

    map.on('load', () => {
      mapLoadedRef.current = true
      // Render pins if events already loaded
      if (events.length > 0) {
        renderAllPins(map)
      }
      // Ask for location
      requestLocation(map)
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      mapLoadedRef.current = false
    }
  }, []) // mount once only

  // ─── RE-RENDER PINS when events / scores / saved / filter change ─────
  useEffect(() => {
    if (!mapRef.current || !mapLoadedRef.current) return
    renderAllPins(mapRef.current)
  }, [events, categoryScores, savedEventIds, showSavedOnly, renderAllPins])

  // ─── DRAW ROUTE ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current) return

    routeMarkersRef.current.forEach(m => m.remove())
    routeMarkersRef.current = []

    const safeMap = mapRef.current
    if (safeMap.getLayer('route')) safeMap.removeLayer('route')
    if (safeMap.getSource('route')) safeMap.removeSource('route')

    if (!routeStops || routeStops.length === 0) return

    const coordinates: [number, number][] = routeStops.map(stop => {
      if (stop.type === 'bar') return [stop.lng, stop.lat]
      const event = SEED_EVENTS.find(e => e.id === stop.eventId)
      return event ? [event.lng, event.lat] : [0, 0]
    }).filter(c => c[0] !== 0)

    routeStops.forEach((stop, index) => {
      let coords: [number, number]
      if (stop.type === 'bar') {
        coords = [stop.lng, stop.lat]
      } else {
        const event = SEED_EVENTS.find(e => e.id === stop.eventId)
        if (!event) return
        coords = [event.lng, event.lat]
      }

      const el = document.createElement('div')
      el.style.cssText = `
        width: 32px; height: 32px; border-radius: 50%;
        background: #00FFD1; color: #0A0A0A;
        display: flex; align-items: center; justify-content: center;
        font-weight: bold; font-size: 14px;
        border: 2px solid #fff;
        box-shadow: 0 0 20px 8px rgba(0,255,209,0.5);
        pointer-events: none;
      `
      el.textContent = String(index + 1)

      const marker = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat(coords)
        .addTo(safeMap)
      routeMarkersRef.current.push(marker)
    })

    if (coordinates.length >= 2) {
      safeMap.addSource('route', {
        type: 'geojson',
        data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } }
      })
      safeMap.addLayer({
        id: 'route', type: 'line', source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#00FFD1', 'line-width': 3, 'line-dasharray': [2, 2] }
      })

      const bounds = coordinates.reduce(
        (b, c) => b.extend(c),
        new mapboxgl.LngLatBounds(coordinates[0], coordinates[0])
      )
      safeMap.fitBounds(bounds, { padding: 80, duration: 1000 })
    }
  }, [routeStops])

  // ─── PAN TO SELECTED EVENT ───────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !selectedEventId) return
    const event = events.find(e => e.id === selectedEventId)
    if (event) {
      mapRef.current.flyTo({ center: [event.lng, event.lat], zoom: 15, duration: 800 })
    }
  }, [selectedEventId, events])

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapContainer}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />

      {/* Glow tier legend — bottom left */}
      <div className="absolute bottom-6 left-4 z-20 bg-[#141414]/90 border border-[#2A2A2A] rounded-xl p-3 text-xs space-y-2">
        <p className="text-[#888888] uppercase tracking-widest text-[10px] mb-1">Relevance</p>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-[#00FFD1]" style={{ boxShadow: '0 0 10px 5px #00FFD1' }} />
          <span className="text-[#F5F5F5]">High match</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#00FFD1]" style={{ boxShadow: '0 0 5px 2px #00FFD1', opacity: 0.65 }} />
          <span className="text-[#888888]">Possible match</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#888888]" style={{ opacity: 0.3 }} />
          <span className="text-[#666666]">Low match</span>
        </div>
      </div>

      {/* Location denied notice */}
      {locationDenied && (
        <div className="absolute bottom-6 right-4 z-20 bg-[#141414]/90 border border-[#2A2A2A] rounded-xl px-3 py-2 text-xs text-[#888888]">
          Showing Edinburgh centre
        </div>
      )}
    </div>
  )
}
