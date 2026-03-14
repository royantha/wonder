// Wonder API smoke test
// Run with: node test-api.mjs
// Make sure your dev server is running first: npm run dev

const BASE = 'http://localhost:3000'
const GREEN = '\x1b[32m✓\x1b[0m'
const RED   = '\x1b[31m✗\x1b[0m'
const BOLD  = '\x1b[1m'
const RESET = '\x1b[0m'
const DIM   = '\x1b[90m'

let passed = 0, failed = 0

function ok(label, detail = '')  { console.log(`  ${GREEN} ${label} ${DIM}${detail}${RESET}`); passed++ }
function fail(label, detail = '') { console.log(`  ${RED} ${label} ${DIM}${detail}${RESET}`); failed++ }

// ── TEST 1: GET /api/events ───────────────────────────────────────────────
console.log(`\n${BOLD}Test 1 — GET /api/events${RESET}`)
try {
  const res = await fetch(`${BASE}/api/events`)
  if (!res.ok) { fail(`Status ${res.status}`) } else {
    ok(`Status ${res.status}`)
    const { events, _meta } = await res.json()
    Array.isArray(events) && events.length > 0 ? ok(`Got ${events.length} events`) : fail('No events returned')
    const e = events[0]
    ;['id','name','venue','category','time','price','lat','lng'].every(f => f in e)
      ? ok('Event shape is correct')
      : fail('Event is missing fields', JSON.stringify(Object.keys(e)))
    if (_meta) console.log(`  ${DIM}  → ${_meta.live} live events + seed data${RESET}`)
  }
} catch (e) {
  fail('Could not connect — is "npm run dev" running?', e.message)
}

// ── TEST 2: POST /api/plan ────────────────────────────────────────────────
console.log(`\n${BOLD}Test 2 — POST /api/plan${RESET}`)
try {
  const start = Date.now()
  const res = await fetch(`${BASE}/api/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Something cultural to start, ending with live music, budget £20',
      categoryScores: { Music: 1.0, 'Folk & Trad': 0.9, Comedy: 0.7, Theatre: 0.5, 'Visual Art': 0.5, Classical: 0.2, 'Open Mic': 0.3, 'World Music': 0.3 },
      events: [] // will use SEED_EVENTS on server
    })
  })
  const elapsed = Date.now() - start

  if (!res.ok) { fail(`Status ${res.status}`) } else {
    ok(`Status ${res.status}  (${elapsed}ms)`)
    const plan = await res.json()
    typeof plan.headline === 'string' ? ok(`Headline: "${plan.headline}"`) : fail('Missing headline')
    Array.isArray(plan.stops) && plan.stops.length >= 2 ? ok(`Got ${plan.stops.length} stops`) : fail('Not enough stops')

    // Show the plan nicely
    console.log(`\n  ${DIM}Your plan:`)
    plan.stops?.forEach((s, i) => {
      if (s.type === 'event')
        console.log(`    ${i+1}. ${s.arrivalTime} — Event ID: ${s.eventId}`)
      else
        console.log(`    ${i+1}. ${s.arrivalTime} — Bar: ${s.name}`)
    })
    console.log(RESET)
  }
} catch (e) {
  fail('Request failed', e.message)
}

// ── RESULT ────────────────────────────────────────────────────────────────
console.log('─'.repeat(45))
if (failed === 0) {
  console.log(`\n${GREEN}${BOLD} All ${passed} tests passed — backend is working! 🎉${RESET}\n`)
} else {
  console.log(`\n${RED}${BOLD} ${failed} test(s) failed — see above${RESET}\n`)
  process.exit(1)
}
