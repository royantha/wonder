import { NextResponse } from 'next/server'
import { SEED_EVENTS, Event } from '@/lib/types'

const SYSTEM_PROMPT = `You are Wonder's Edinburgh night-out planning agent. You know Edinburgh's venues, streets and walking times intimately. Your job is to build a real, sequenced evening itinerary.

You will receive:
- The user's natural language request for their ideal night
- A list of real events happening tonight in Edinburgh
- The user's category preference scores (higher = they love it)

Your output must include 3-4 stops total:
- 2-3 real event stops selected from the events list
- 1 bar stop placed naturally between events — suggest a real Edinburgh bar near the surrounding venues, with a one-line description of why it fits the evening

Rules:
- Honour the user's request closely — if they say comedy then club, start with comedy
- Order stops chronologically — respect event start times, leave 15-30 mins for bar stops
- Use real Edinburgh walking directions for transitions (10-15 min between Old Town venues, 20-25 min to New Town, 30+ min to Leith — suggest bus if over 20 min walk)
- Weight event selection toward higher categoryScores
- Bar stop must be a real Edinburgh bar near the other venues
- Write in the voice of a knowledgeable Edinburgh local — warm, direct, no tourist-speak

Return ONLY valid JSON in exactly this shape, nothing else:
{
  "headline": "Short punchy title for the night",
  "stops": [
    {
      "type": "event",
      "eventId": "must match an id in the events array",
      "arrivalTime": "7:30pm",
      "duration": "About 90 mins",
      "transition": "Walk down to Grassmarket, 8 mins →"
    },
    {
      "type": "bar",
      "name": "The Halfway House",
      "address": "24 Fleshmarket Close",
      "lat": 55.9501,
      "lng": -3.1896,
      "arrivalTime": "9:00pm",
      "duration": "About 45 mins",
      "description": "Edinburgh's most famous hidden staircase bar. Tiny, ancient, perfect.",
      "transition": "Head down the Royal Mile, 4 mins →"
    },
    {
      "type": "event",
      "eventId": "s1",
      "arrivalTime": "10:00pm",
      "duration": "As long as you last",
      "transition": ""
    }
  ]
}`

// This is the safe fallback plan — shown if OpenAI fails or key is missing
// Uses real event IDs from SEED_EVENTS so the frontend can always render it
const FALLBACK_PLAN = {
  headline: "A classic Edinburgh night",
  stops: [
    {
      type: "event",
      eventId: "s11",        // Comedy Showcase @ Assembly Roxy
      arrivalTime: "8:00pm",
      duration: "About 90 mins",
      transition: "Head down Blair Street, 4 mins →"
    },
    {
      type: "bar",
      name: "The Bow Bar",
      address: "80 West Bow",
      lat: 55.9478,
      lng: -3.1926,
      arrivalTime: "9:30pm",
      duration: "About 45 mins",
      description: "One of Edinburgh's finest real ale pubs. Dark wood, no music, perfect pint.",
      transition: "Walk down Cowgate, 6 mins →"
    },
    {
      type: "event",
      eventId: "s1",         // Techno Night @ Sneaky Pete's
      arrivalTime: "10:30pm",
      duration: "Until your ears ring",
      transition: ""
    }
  ]
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { message, categoryScores, events } = body

    // Use events sent from frontend if available, otherwise use seed data
    const availableEvents: Event[] = events?.length ? events : SEED_EVENTS

    // No API key → return fallback immediately (still a good night out!)
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      console.log('[Wonder/plan] No OPENAI_API_KEY found — using fallback plan')
      return NextResponse.json(FALLBACK_PLAN)
    }

    // Call OpenAI GPT-4o
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        max_tokens: 1200,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `User's request: "${message}"
Category preference scores: ${JSON.stringify(categoryScores)}
Tonight's events (pick eventIds only from this list): ${JSON.stringify(
  availableEvents.map(e => ({
    id: e.id,
    name: e.name,
    venue: e.venue,
    neighbourhood: e.neighbourhood,
    category: e.category,
    time: e.time,
    price: e.price,
    lat: e.lat,
    lng: e.lng,
  }))
)}`
          }
        ]
      })
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('[Wonder/plan] OpenAI error:', response.status, errText)
      return NextResponse.json(FALLBACK_PLAN)
    }

    const data = await response.json()
    const result = JSON.parse(data.choices[0].message.content ?? '{}')

    // Make sure GPT returned the shape we expect
    if (!result.headline || !Array.isArray(result.stops) || result.stops.length < 2) {
      console.warn('[Wonder/plan] GPT returned unexpected shape:', result)
      return NextResponse.json(FALLBACK_PLAN)
    }

    // Make sure every eventId GPT returned actually exists in our events list
    // (GPT sometimes hallucinates IDs — this catches that)
    const validIds = new Set(availableEvents.map(e => e.id))
    const hasInvalidId = result.stops.some(
      (s: { type: string; eventId?: string }) =>
        s.type === 'event' && s.eventId && !validIds.has(s.eventId)
    )
    if (hasInvalidId) {
      console.warn('[Wonder/plan] GPT returned unknown eventId — using fallback')
      return NextResponse.json(FALLBACK_PLAN)
    }

    return NextResponse.json(result)

  } catch (error) {
    console.error('[Wonder/plan] Unexpected error:', error)
    // Always return something usable — never a crash screen
    return NextResponse.json(FALLBACK_PLAN)
  }
}
