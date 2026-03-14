import { NextResponse } from 'next/server'
import { SEED_EVENTS, Event, EventCategory } from '@/lib/types'

// Map PredictHQ's category names to Wonder's category names
const CATEGORY_MAP: Record<string, EventCategory> = {
  concerts: 'Music',
  festivals: 'Folk & Trad',
  performing_arts: 'Theatre',
  community: 'Music',
  expos: 'Visual Art',
  film: 'Theatre',
}

// Try to get real live events from PredictHQ
// If anything goes wrong, we silently use seed data instead
async function getLiveEvents(): Promise<Event[]> {
  const token = process.env.PREDICTHQ_API_KEY

  // No key? Just use seed data — that's fine
  if (!token) return []

  try {
    const today = new Date().toISOString().split('T')[0]
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0]

    const params = new URLSearchParams({
      'location_around.origin': '55.9533,-3.1883', // Edinburgh city centre
      'location_around.offset': '5km',
      'start.gte': today,
      'start.lte': nextWeek,
      category: 'concerts,festivals,performing_arts,community,expos,film',
      limit: '30',
      sort: 'start',
    })

    const res = await fetch(
      `https://api.predicthq.com/v1/events/?${params}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      }
    )

    if (!res.ok) return []

    const data = await res.json()

    // Convert PredictHQ format → Wonder Event format
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data.results ?? []).map((e: any, i: number): Event => {
      const venueName =
        e.entities?.find((en: { type: string; name: string }) => en.type === 'venue')?.name ??
        'Edinburgh Venue'

      const startDate = new Date(e.start)
      const timeStr = startDate.toLocaleTimeString('en-GB', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      })

      return {
        id: `live_${i}`,
        name: e.title,
        venue: venueName,
        neighbourhood: 'Old Town',
        category: CATEGORY_MAP[e.category] ?? 'Music',
        time: timeStr,
        price: 'Check website',
        lat: e.location?.[1] ?? 55.9533,
        lng: e.location?.[0] ?? -3.1883,
        description:
          e.description?.slice(0, 150) ??
          `Live event at ${venueName}. Check the venue for details.`,
      }
    })
  } catch {
    // If anything fails, silently return empty — seed data will be used
    return []
  }
}

export async function GET() {
  const liveEvents = await getLiveEvents()

  // Live events first, then seed events to fill the map
  const allEvents: Event[] =
    liveEvents.length > 0
      ? [...liveEvents, ...SEED_EVENTS].slice(0, 40)
      : SEED_EVENTS

  return NextResponse.json({
    events: allEvents,
    _meta: {
      live: liveEvents.length,
      total: allEvents.length,
    },
  })
}
