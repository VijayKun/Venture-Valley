import {encounters} from './living'
import { elevation } from './land'

export type RegionId = 0 | 1 | 2 | 3
export type StopKind = 'sign' | 'guide' | 'guestbook' | 'view' | 'flower' | 'detail' | 'campfire' | 'spot'
export type JournalCategory = 'Location' | 'Flower' | 'Landmark' | 'Note' | 'Village Discoveries' | 'Wildlife Encounters' | 'Rare Sky Events' | 'Natural Wonders'

export type GuideTopic = {
 label: string
 lines: string[]
}

export type Stop = {
 id: string
 region: RegionId
 kind: StopKind
 category: JournalCategory
 name: string
 prompt: string
 x: number
 z: number
 radius: number
 yaw?: number
 mysteryHint: string
 subtitle: string
 lines: string[]
 topics?: GuideTopic[]
 camera?: {
  pos: [number, number, number]
  look: [number, number, number]
  hidePlayer?: boolean
 }
}

const lookFrom = (x: number, z: number, dy: number, tx: number, ty: number, tz: number, hidePlayer = false) => ({
 pos: [x, elevation(x, z) + dy, z] as [number, number, number],
 look: [tx, elevation(tx, tz) + ty, tz] as [number, number, number],
 hidePlayer,
})

import {constellations,snowSite,swing,mailbox} from './moments'
import {winter,treeSite} from './season'
const christmasTree:Stop={
 id:'village-christmas',region:0,category:'Landmark',kind:'detail',name:'Christmas tree',
 prompt:'Make a Christmas wish',...treeSite,radius:4.1,
 mysteryHint:'Follow the golden lights near the fountain',
 subtitle:'Welcome Village',
 lines:['Merry Christmas, wanderer. May you find a little peace in this world.']
}
const snowStop:Stop={...snowSite,id:'village-snow',kind:'detail',region:0,category:'Landmark',radius:2.45,name:'Snow friend',prompt:'Build a snowman',subtitle:'Welcome Village',mysteryHint:'A cluster of snowballs by the square',lines:['Stack three snowballs and choose a winter outfit.']}
export const stops: Stop[] = [
 ...(winter?[snowStop]:[]),
 {...swing,id:'forest-swing',kind:'detail',region:2,category:'Location',radius:2.7,name:'Branch swing',prompt:'Ride the swing',subtitle:'Whispering Forest',mysteryHint:'A seat east of the pond',lines:['Lean into the arc, then let the branches carry you.']},
 {...mailbox,id:'village-mail',kind:'detail',region:0,category:'Note',radius:2.6,name:'Letter to your future self',prompt:'Open mailbox',subtitle:'Welcome Village',mysteryHint:'The red box on the beach road',lines:['A letter for a day you haven’t met yet.']},
 ...(winter?[christmasTree]:[]),
 // Welcome Village (region 0)
 {
  id: 'village-sign',
  region: 0,
  kind: 'sign',
  category: 'Landmark',
  name: 'Village Crossroads Sign',
  prompt: 'Read sign',
  x: -3.2,
  z: 10.2,
  radius: 2.9,
  yaw: 0.2,
  mysteryHint: 'A weathered wooden post near the fountain arrival',
  subtitle: 'Welcome Village · Directions',
  lines: [
   'North winds climb toward Moonlight Hills. West trails slip beneath the pines of Whispering Forest.',
   'Behind the fountain, a sandy path leads south to Sunset Beach, its pier, and the lighthouse.',
   'Nothing here is timed or scored. Wander wherever the breeze feels kind.',
  ],
 },
 {
  id: 'village-guide',
  region: 0,
  kind: 'guide',
  category: 'Location',
  name: 'Isla, Village Caretaker',
  prompt: 'Talk to Isla',
  x: 3.0,
  z: 3.55,
  radius: 3.0,
  mysteryHint: 'Someone tending the blossoms beside the plaza fountain',
  subtitle: 'Welcome Village · Local Guide',
  lines: [
   'Hello, traveler. Welcome to ROGOR Island — a quiet little world away from the noise.',
   'Feel free to walk along the paths, rest on a bench, or wade into the sea.',
  ],
  topics: [
   {
    label: 'Tell me about this place',
    lines: [
     'The village grew around this spring. Folks come here to read in the library, bake bread at dawn, and watch the lanterns come on.',
     'There are no errands waiting for you here. Even the clocks are only for enjoying the light.',
    ],
   },
   {
    label: 'Where should I wander?',
    lines: [
     'If you like the sea, follow the south trail past the cottages to Sunset Beach and walk out to the end of the pier.',
     'If you prefer shade, head west into Whispering Forest — three rare wildflowers bloom near the trails and pond.',
     'And when dusk settles, Moonlight Hills to the north has a warm fire and a wide view of everything.',
    ],
   },
   {
    label: 'Any quiet secrets nearby?',
    lines: [
     'There is a guestbook outside the south cottage where passersby leave little notes for themselves.',
     'Keep your eyes open near the pond dock and the old lighthouse too — small stories tend to linger by the water.',
    ],
   },
  ],
  camera: lookFrom(1.5, 5.7, 1.52, 3.0, 1.32, 3.55, true),
 },
 {
  id: 'village-guestbook',
  region: 0,
  kind: 'guestbook',
  category: 'Note',
  name: 'Cottage Guestbook',
  prompt: 'Open guestbook',
  x: -8.8,
  z: 17.2,
  radius: 2.9,
  yaw: 0.75,
  mysteryHint: 'A small wooden lectern beside a village porch',
  subtitle: 'Welcome Village · Shared Pages',
  lines: [
   'A linen-bound notebook rests under a warm eaves lamp. Your notes stay privately in this browser.',
  ],
 },

 // Sunset Beach (region 1)
 {
  id: 'beach-pier-sign',
  region: 1,
  kind: 'sign',
  category: 'Landmark',
  name: 'Timber Pier Notice',
  prompt: 'Read sign',
  x: -2.8,
  z: 91.2,
  radius: 2.9,
  yaw: 0.12,
  mysteryHint: 'A salt-bleached signpost where sand meets planks',
  subtitle: 'Sunset Beach · Pier Entrance',
  lines: [
   'Salt Pier — Built of weathered cedar and steady pilings.',
   'Walk out to the brass spyglass at the end, or slip down to the shoreline for a calm swim.',
  ],
 },
 {
  id: 'tower-stairs', name:'Lighthouse stairs',kind:'detail',category:'Landmark',region:1,
  prompt:'Enter lighthouse',x:-24,z:91.55,radius:2.7,subtitle:'Sunset Beach',
  mysteryHint:'A wooden door on the seaward side of the striped tower',lines:['Climb the spiral stairs for a view over the bay.'],
 },
 {
  id:'wreck-chest',name:'The Salt Sparrow',kind:'detail',category:'Location',region:1,
  prompt:'Inspect pirate chest',x:16.2,z:111,radius:2.95,subtitle:'Sunset Beach',
  mysteryHint:'Follow the broken mast east of the pier',lines:['The crew left their treasure behind.'],
  camera:{pos:[18.05,3.68,109.24],look:[16.2,1.94,111],hidePlayer:true},
 },
 {
  id: 'beach-lighthouse-sign',
  region: 1,
  kind: 'sign',
  category: 'Note',
  name: 'Lighthouse Keeper’s Note',
  prompt: 'Read keeper’s note',
  x: -20.2,
  z: 89.6,
  radius: 3.1,
  yaw: -0.25,
  mysteryHint: 'A plaque near the striped tower on the western sands',
  subtitle: 'Sunset Beach · Lighthouse Point',
  lines: [
   '“I trim the amber lens before dusk each evening, though the boats mostly know their way home by heart.”',
   '“Stay as long as you like. The sea does not hurry.”',
  ],
 },
 {
  id: 'beach-telescope',
  region: 1,
  kind: 'view',
  category: 'Landmark',
  name: 'Pier Brass Telescope',
  prompt: 'Look through telescope',
  x: 0,
  z: 117.2,
  radius: 2.9,
  mysteryHint: 'Something glinting at the very last plank over the waves',
  subtitle: 'Sunset Beach · Ocean Horizon',
  lines: [
   'Through the salt-warmed lens, turquoise shallows fade into deep cerulean. A lone gull drifts beyond the swell.',
  ],
  camera: lookFrom(0, 117.7, 1.48, 0, 0.25, 195, true),
 },
 {
  id: 'beach-shell',
  region: 1,
  kind: 'spot',
  category: 'Location',
  name: 'Pearl Tidepool Shell',
  prompt: 'Observe shore',
  x: 16,
  z: 91,
  radius: 2.9,
  mysteryHint: 'A pale spiral resting quietly on the eastern beach',
  subtitle: 'Sunset Beach · Quiet Shore',
  lines: [
   'A smooth spiral shell rests half in warm sand, catching the sun like mother-of-pearl.',
   'If you pause here a moment, the rhythm of the surf feels slower than time.',
  ],
 },

 // Whispering Forest (region 2)
 {
  id: 'forest-lily',
  region: 2,
  kind: 'flower',
  category: 'Flower',
  name: 'Starlight Lily',
  prompt: 'Inspect flower',
  x: -47,
  z: -11.5,
  radius: 2.8,
  mysteryHint: 'Pale petals opening beside still woodland water',
  subtitle: 'Whispering Forest · Rare Bloom',
  lines: [
   'Starlight Lily (Nymphaea noctis) — Its cream-white petals open widest where pine shade meets quiet water.',
   'Locals say its roots twine all the way beneath the wooden pond deck.',
  ],
 },
 {
  id: 'forest-honey',
  region: 2,
  kind: 'flower',
  category: 'Flower',
  name: 'Honey Bloom',
  prompt: 'Inspect flower',
  x: -56,
  z: 29,
  radius: 2.8,
  mysteryHint: 'A warm golden blossom tucked beside the southern forest trail',
  subtitle: 'Whispering Forest · Rare Bloom',
  lines: [
   'Honey Bloom (Melilotus aurea) — Small sun-colored blossoms scented faintly of wildflower nectar and warm cedar.',
   'They tend to grow along the paths that wander down toward the coast.',
  ],
 },
 {
  id: 'forest-bell',
  region: 2,
  kind: 'flower',
  category: 'Flower',
  name: 'Dewdrop Bell',
  prompt: 'Inspect flower',
  x: -68,
  z: -36,
  radius: 2.8,
  mysteryHint: 'A delicate sky-blue bell nodding beneath the northern pines',
  subtitle: 'Whispering Forest · Rare Bloom',
  lines: [
   'Dewdrop Bell (Campanula roris) — Translucent indigo bells that hold morning mist long after sunrise.',
   'Their stems sway even when the clearing around them feels completely still.',
  ],
 },
 {
  id: 'forest-deck',
  region: 2,
  kind: 'detail',
  category: 'Location',
  name: 'Still Water Lantern',
  prompt: 'Read lantern tag',
  x: -71.2,
  z: -5.8,
  radius: 2.9,
  mysteryHint: 'A low lantern post where the west path meets the pond deck',
  subtitle: 'Whispering Forest · Woodland Pond',
  lines: [
   'A brass tag hangs from the post: “Walk softly across the pond. Listen for frogs after sundown.”',
  ],
 },
 {
  id: 'forest-cabin',
  region: 2,
  kind: 'detail',
  category: 'Note',
  name: 'Hideaway Porch Note',
  prompt: 'Read porch note',
  x: -78.8,
  z: -23.4,
  radius: 3.1,
  mysteryHint: 'A folded page resting beside a tucked-away woodland cabin',
  subtitle: 'Whispering Forest · Hidden Cabin',
  lines: [
   '“Whoever found this path through the pines — take a breath. There is a kettle inside and nowhere else you have to be.”',
  ],
 },

 // Moonlight Hills (region 3)
 {
  id: 'hills-campfire',
  region: 3,
  kind: 'campfire',
  category: 'Location',
  name: 'Summit Campfire',
  prompt: 'Rest by the fire',
  x: -3,
  z: -73,
  radius: 3.2,
  mysteryHint: 'Warm embers glowing near a ring of stones on the high ridge',
  subtitle: 'Moonlight Hills · Campfire',
  lines: [
   'Cedar sparks drift upward into the cool air. Your shoulders drop a little.',
   'Down below, the village chimneys and beach surf seem like memories from a gentle book.',
   'Sometimes the best part of a climb is simply sitting still once the wind settles.',
   'Whenever you are ready, the trails back down will wait.',
  ],
  camera: lookFrom(-6.6, -70.1, 1.45, -1.6, 0.8, -74.8, false),
 },
 {
  id: 'hills-lookout',
  region: 3,
  kind: 'view',
  category: 'Landmark',
  name: 'Hilltop Lookout Scope',
  prompt: 'Look out over island',
  x: 6,
  z: -71,
  radius: 3.1,
  mysteryHint: 'An angled brass scope perched on the highest ridge',
  subtitle: 'Moonlight Hills · Island Panorama',
  lines: [
   'From the ridge, the whole miniature island unfolds: village roofs, forest pines, the pond, and the long cedar pier meeting the sea.',
  ],
  camera: lookFrom(6.4, -71.4, 2.25, -4, 0, 26, true),
 },
 {
  id: 'hills-cairn',
  region: 3,
  kind: 'spot',
  category: 'Note',
  name: 'Summit Stone Cairn',
  prompt: 'Stack stones',
  x: 1.5,
  z: -78,
  radius: 2.8,
  mysteryHint: 'Balanced river stones stacked beside the ridge trail',
  subtitle: 'Moonlight Hills · High Trail',
  camera: lookFrom(2.6, -74.7, 1.86, 1.5, 0.59, -78, true),
  lines: [
   'Smooth stones balanced one by one without mortar. At the base, someone scratched a single line: “Small steps still reach the sky.”',
  ],
 },
]

export const JOURNAL_KEY = 'rogor-island-journal-v1'
export const GUESTBOOK_KEY = 'rogor-island-guestbook-v1'

export type JournalData = {
 version: 1
 discovered: Record<string, string>
}

export type GuestbookEntry = {
 id: string
 author: string
 text: string
 date: string
 builtin?: boolean
}

const DEFAULT_ENTRIES: GuestbookEntry[] = [
 {
  id: 'keeper-welcome',
  author: 'Isla',
  text: 'Left the lantern lit for anyone passing through. Leave a quiet note for your future self if you feel like it.',
  date: 'Island Keeper',
  builtin: true,
 },
]

export function journalLoad(): JournalData {
 try {
  const raw = JSON.parse(localStorage.getItem(JOURNAL_KEY) || 'null')
  if (raw && raw.version === 1 && raw.discovered && typeof raw.discovered === 'object') {
   const validIds = new Set([...encounters.map(s=>s.id),...stops.map(s => s.id),christmasTree.id,snowStop.id,...constellations.map((_,i)=>'stars-'+i)])
   const discovered: Record<string, string> = {}
   for (const [k, v] of Object.entries(raw.discovered)) {
    if (validIds.has(k) && typeof v === 'string') discovered[k] = v
   }
   return { version: 1, discovered }
  }
 } catch {
  /* ignore unreadable storage */
 }
 return { version: 1, discovered: {} }
}

export function journalRecord(id: string): { data: JournalData; isNew: boolean } {
 const current = journalLoad()
 if (current.discovered[id]) return { data: current, isNew: false }
 const next: JournalData = {
  version: 1,
  discovered: { ...current.discovered, [id]: new Date().toISOString().slice(0, 10) },
 }
 try {
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(next))
 } catch {
  /* ignore storage quota/privacy restrictions */
 }
 return { data: next, isNew: true }
}

export function journalStats(data: JournalData) {
 const total = stops.length
 const found = stops.filter(s => !!data.discovered[s.id]).length
 const percent = total ? Math.round((found / total) * 100) : 0
 const byRegion = ([0, 1, 2, 3] as RegionId[]).map(r => {
  const list = stops.filter(s => s.region === r)
  const done = list.filter(s => !!data.discovered[s.id]).length
  return { region: r, total: list.length, found: done }
 })
 return { total, found, percent, byRegion }
}

export function guestbookLoad(): GuestbookEntry[] {
 try {
  const raw = JSON.parse(localStorage.getItem(GUESTBOOK_KEY) || 'null')
  if (raw && raw.version === 1 && Array.isArray(raw.entries)) {
   const userEntries = raw.entries.filter(
    (e: unknown): e is GuestbookEntry =>
     !!e &&
     typeof e === 'object' &&
     typeof (e as GuestbookEntry).id === 'string' &&
     typeof (e as GuestbookEntry).author === 'string' &&
     typeof (e as GuestbookEntry).text === 'string' &&
     typeof (e as GuestbookEntry).date === 'string' &&
     !(e as GuestbookEntry).builtin,
   )
   return [...DEFAULT_ENTRIES, ...userEntries]
  }
 } catch {
  /* ignore unreadable storage */
 }
 return [...DEFAULT_ENTRIES]
}

function guestbookSave(entries: GuestbookEntry[]) {
 const custom = entries.filter(e => !e.builtin).slice(0, 40)
 try {
  localStorage.setItem(GUESTBOOK_KEY, JSON.stringify({ version: 1, entries: custom }))
 } catch {
  /* ignore storage errors */
 }
}

export function guestbookAdd(authorRaw: string, textRaw: string): GuestbookEntry[] {
 const text = textRaw.trim().slice(0, 220)
 if (!text) return guestbookLoad()
 const author = authorRaw.trim().slice(0, 32) || 'Wanderer'
 const entry: GuestbookEntry = {
  id: 'note-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
  author,
  text,
  date: new Date().toISOString().slice(0, 10),
 }
 const current = guestbookLoad().filter(e => !e.builtin)
 const next = [...DEFAULT_ENTRIES, entry, ...current]
 guestbookSave(next)
 return next
}

export function guestbookRemove(id: string): GuestbookEntry[] {
 const next = guestbookLoad().filter(e => e.builtin || e.id !== id)
 guestbookSave(next)
 return next
}
