export type EventCategory = 
  | 'Music'
  | 'Folk & Trad'
  | 'Comedy'
  | 'Theatre'
  | 'Visual Art'
  | 'Classical'
  | 'Open Mic'
  | 'World Music'

export interface Event {
  id: string
  name: string
  venue: string
  category: EventCategory
  time: string
  price: string
  lat: number
  lng: number
  description: string
  neighbourhood: string
}

export interface BarStop {
  type: 'bar'
  name: string
  address: string
  lat: number
  lng: number
  arrivalTime: string
  duration: string
  description: string
  transition: string
}

export interface EventStop {
  type: 'event'
  eventId: string
  arrivalTime: string
  duration: string
  transition: string
  event?: Event
}

export type PlanStop = BarStop | EventStop

export interface Plan {
  headline: string
  stops: PlanStop[]
}

export type CategoryScores = Record<EventCategory, number>

export interface UserPreferences {
  categories: EventCategory[]
  hasCompletedOnboarding: boolean
  savedEvents: string[]
  plannedNight: string[]
  categoryScores: CategoryScores
}

export const CATEGORY_COLORS: Record<EventCategory, string> = {
  'Music': '#00FFD1',
  'Folk & Trad': '#FF6B35',
  'Comedy': '#FFB300',
  'Theatre': '#FF2D78',
  'Visual Art': '#9B5DE5',
  'Classical': '#C0A080',
  'Open Mic': '#ADFF2F',
  'World Music': '#00D4FF',
}

export const DEFAULT_CATEGORY_SCORES: CategoryScores = {
  'Music': 1.0,
  'Folk & Trad': 0.95,
  'Comedy': 0.7,
  'Theatre': 0.55,
  'Visual Art': 0.5,
  'Open Mic': 0.35,
  'World Music': 0.25,
  'Classical': 0.15,
}

export const CATEGORY_INFO: Record<EventCategory, { label: string; color: string; emoji: string }> = {
  'Music': { label: 'Music', color: '#00FFD1', emoji: '🎵' },
  'Folk & Trad': { label: 'Folk & Trad', color: '#FF6B35', emoji: '🎻' },
  'Comedy': { label: 'Comedy', color: '#FFB300', emoji: '😂' },
  'Theatre': { label: 'Theatre', color: '#FF2D78', emoji: '🎭' },
  'Visual Art': { label: 'Visual Art', color: '#9B5DE5', emoji: '🎨' },
  'Classical': { label: 'Classical', color: '#C0A080', emoji: '🎼' },
  'Open Mic': { label: 'Open Mic', color: '#ADFF2F', emoji: '🎤' },
  'World Music': { label: 'World Music', color: '#00D4FF', emoji: '🌍' },
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  categories: [],
  hasCompletedOnboarding: false,
  savedEvents: [],
  plannedNight: [],
  categoryScores: DEFAULT_CATEGORY_SCORES,
}

// All 35 seed events
export const SEED_EVENTS: Event[] = [
  { id: "s1", name: "Techno Night", venue: "Sneaky Pete's", lat: 55.9487, lng: -3.1876, neighbourhood: "Old Town", category: "Music", time: "10:00pm", price: "£8", description: "Edinburgh's most committed small club." },
  { id: "s2", name: "Folk Session", venue: "Sandy Bell's", lat: 55.9467, lng: -3.1892, neighbourhood: "Old Town", category: "Folk & Trad", time: "9:00pm", price: "Free", description: "The sessions start when they start." },
  { id: "s3", name: "Experimental Theatre", venue: "Summerhall", lat: 55.9398, lng: -3.1831, neighbourhood: "Newington", category: "Theatre", time: "7:30pm", price: "£12", description: "Edinburgh's most adventurous arts venue." },
  { id: "s4", name: "Jazz Evening", venue: "The Voodoo Rooms", lat: 55.9527, lng: -3.1896, neighbourhood: "New Town", category: "Music", time: "8:00pm", price: "£6", description: "Baroque interiors, late-night jazz." },
  { id: "s5", name: "Classical Recital", venue: "The Queen's Hall", lat: 55.9414, lng: -3.1827, neighbourhood: "Newington", category: "Classical", time: "7:30pm", price: "£18", description: "Intimate enough to hear the breath before each note." },
  { id: "s6", name: "Unsigned Showcase", venue: "Leith Depot", lat: 55.9752, lng: -3.1683, neighbourhood: "Leith", category: "Music", time: "8:00pm", price: "Free", description: "Four bands, no covers." },
  { id: "s7", name: "Immersive Art Installation", venue: "The Caves", lat: 55.9486, lng: -3.1878, neighbourhood: "Old Town", category: "Visual Art", time: "6:00pm", price: "£5", description: "Beneath the bridges, something strange is happening." },
  { id: "s8", name: "New Writing Night", venue: "Traverse Theatre", lat: 55.9462, lng: -3.2051, neighbourhood: "West End", category: "Theatre", time: "7:45pm", price: "£15", description: "Scotland's new writing powerhouse." },
  { id: "s9", name: "Late Night Jazz", venue: "The Jazz Bar", lat: 55.9474, lng: -3.1900, neighbourhood: "Old Town", category: "Music", time: "11:00pm", price: "£5", description: "It starts late. It ends later." },
  { id: "s10", name: "Punk and Rock Night", venue: "Bannerman's", lat: 55.9484, lng: -3.1872, neighbourhood: "Old Town", category: "Music", time: "9:00pm", price: "£5", description: "Low ceilings, loud guitars, cold beer." },
  { id: "s11", name: "Comedy Showcase", venue: "Assembly Roxy", lat: 55.9462, lng: -3.1841, neighbourhood: "Southside", category: "Comedy", time: "8:00pm", price: "£10", description: "Six comedians, one night, zero safety nets." },
  { id: "s12", name: "World Music Night", venue: "The Bongo Club", lat: 55.9497, lng: -3.1808, neighbourhood: "Old Town", category: "World Music", time: "9:00pm", price: "£7", description: "Holyrood's most colourful night out." },
  { id: "s13", name: "Private View", venue: "Dovecot Studios", lat: 55.9488, lng: -3.1845, neighbourhood: "Old Town", category: "Visual Art", time: "6:30pm", price: "Free", description: "Tapestry and contemporary art in a stunning space." },
  { id: "s14", name: "Club Night", venue: "The Liquid Room", lat: 55.9486, lng: -3.1935, neighbourhood: "Old Town", category: "Music", time: "11:00pm", price: "£10", description: "Victoria Street's underground institution." },
  { id: "s15", name: "Orchestral Concert", venue: "Usher Hall", lat: 55.9451, lng: -3.2066, neighbourhood: "West End", category: "Classical", time: "7:30pm", price: "£22", description: "Edinburgh's grandest stage." },
  { id: "s16", name: "Acoustic Songwriter Night", venue: "The Hug and Pint", lat: 55.9741, lng: -3.1734, neighbourhood: "Leith", category: "Music", time: "8:30pm", price: "Free", description: "Intimate songwriter sets in Leith's best pub." },
  { id: "s17", name: "Stand-up Showcase", venue: "The Stand Comedy Club", lat: 55.9558, lng: -3.1878, neighbourhood: "New Town", category: "Comedy", time: "8:00pm", price: "£10", description: "Edinburgh's legendary comedy institution." },
  { id: "s18", name: "Drag Cabaret", venue: "CC Blooms", lat: 55.9554, lng: -3.1836, neighbourhood: "New Town", category: "Theatre", time: "10:00pm", price: "£5", description: "Sequins, sass and showmanship." },
  { id: "s19", name: "Jazz Brunch", venue: "The Palmerston", lat: 55.9471, lng: -3.2109, neighbourhood: "West End", category: "Music", time: "11:00am", price: "Free", description: "Sunday jazz with eggs benedict." },
  { id: "s20", name: "Life Drawing", venue: "Stills Gallery", lat: 55.9496, lng: -3.1889, neighbourhood: "Old Town", category: "Visual Art", time: "7:00pm", price: "£8", description: "Drop-in life drawing on Cockburn Street." },
  { id: "s21", name: "Poetry Slam", venue: "Scottish Storytelling Centre", lat: 55.9499, lng: -3.1844, neighbourhood: "Old Town", category: "Open Mic", time: "7:30pm", price: "£6", description: "Words sharp enough to cut through the cold." },
  { id: "s22", name: "Trad Session", venue: "The Royal Oak", lat: 55.9483, lng: -3.1843, neighbourhood: "Old Town", category: "Folk & Trad", time: "9:00pm", price: "Free", description: "Tiny room, enormous atmosphere." },
  { id: "s23", name: "Funk and Soul Night", venue: "Cabaret Voltaire", lat: 55.9487, lng: -3.1868, neighbourhood: "Old Town", category: "Music", time: "10:00pm", price: "£7", description: "Blair Street's underground vaults." },
  { id: "s24", name: "Open Mic Night", venue: "Whistlebinkies", lat: 55.9489, lng: -3.1854, neighbourhood: "Old Town", category: "Open Mic", time: "9:00pm", price: "Free", description: "South Bridge's nightly musical democracy." },
  { id: "s25", name: "Indie Rock Night", venue: "Opium", lat: 55.9486, lng: -3.1877, neighbourhood: "Old Town", category: "Music", time: "11:00pm", price: "£6", description: "Cowgate at its most gloriously chaotic." },
  { id: "s26", name: "Spoken Word and Beats", venue: "Forest Cafe", lat: 55.9453, lng: -3.1986, neighbourhood: "Southside", category: "Open Mic", time: "8:00pm", price: "Free", description: "Hip hop poetry in Edinburgh's most radical space." },
  { id: "s27", name: "String Quartet", venue: "Reid Concert Hall", lat: 55.9455, lng: -3.1888, neighbourhood: "Southside", category: "Classical", time: "7:30pm", price: "£15", description: "University of Edinburgh's stunning concert hall." },
  { id: "s28", name: "Blues Night", venue: "Jam House", lat: 55.9533, lng: -3.1949, neighbourhood: "New Town", category: "Music", time: "8:30pm", price: "£8", description: "New Town goes south. Blues and soul." },
  { id: "s29", name: "Sketch Comedy Night", venue: "Gilded Balloon", lat: 55.9483, lng: -3.1895, neighbourhood: "Old Town", category: "Comedy", time: "8:00pm", price: "£12", description: "The Fringe venue that never really closes." },
  { id: "s30", name: "Printmaking Open Studio", venue: "Edinburgh Printmakers", lat: 55.9459, lng: -3.2021, neighbourhood: "West End", category: "Visual Art", time: "6:00pm", price: "Free", description: "Watch artists work, buy something you'll treasure." },
  { id: "s31", name: "World Jazz Fusion", venue: "The Blue Blazer", lat: 55.9454, lng: -3.2001, neighbourhood: "West End", category: "World Music", time: "9:30pm", price: "Free", description: "A West End pub with a broad musical mind." },
  { id: "s32", name: "Electronica and Visuals", venue: "Bongo Club", lat: 55.9497, lng: -3.1808, neighbourhood: "Old Town", category: "Music", time: "10:30pm", price: "£9", description: "Projected visuals, heavy bass." },
  { id: "s33", name: "Choir Night", venue: "St Giles Cathedral", lat: 55.9494, lng: -3.1916, neighbourhood: "Old Town", category: "Classical", time: "7:30pm", price: "£8", description: "Sacred acoustics, secular joy." },
  { id: "s34", name: "Film Screening", venue: "Filmhouse", lat: 55.9449, lng: -3.2042, neighbourhood: "West End", category: "Theatre", time: "7:00pm", price: "£13", description: "Independent cinema and a proper argument after." },
  { id: "s35", name: "Unsigned Bands Night", venue: "Henry's Cellar Bar", lat: 55.9441, lng: -3.2087, neighbourhood: "West End", category: "Music", time: "8:00pm", price: "£5", description: "Three bands, no hype, just music." },
]
