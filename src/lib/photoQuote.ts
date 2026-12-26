export type PhotoPropertyKind = 'home' | 'storefront'

export type PhotoSlotId = 'front' | 'left' | 'right' | 'back' | 'other'

export type PhotoObstructionKind = 'bush' | 'tree' | 'structure' | 'other'

export type PhotoObstruction = {
  kind: PhotoObstructionKind
  detail: string
  windowsAffected: number
}

export type PhotoWindowKind =
  | 'double-hung'
  | 'casement'
  | 'slider'
  | 'bay'
  | 'garden'
  | 'picture'
  | 'arched'
  | 'awning'
  | 'french'
  | 'grid'
  | 'french-door'
  | 'storefront'
  | 'entry'
  | 'partition'
  | 'ribbon'
  | 'transom'
  | 'other'

export type PhotoOpeningRole = 'window' | 'door'

export type PhotoOpeningRow = 'upper' | 'main'

export type PhotoOpening = {
  role: PhotoOpeningRole
  kind: PhotoWindowKind
  row: PhotoOpeningRow
  x: number
  y: number
  w: number
  h: number
  panes: number
  blocked: boolean
}

export type PhotoWindowTypeCount = {
  kind: PhotoWindowKind
  windowCount: number
  paneCount: number
}

export type PhotoSideAnalysis = {
  slot: PhotoSlotId
  windowCount: number
  paneCount: number
  stories: 1 | 2
  twoStoryWindows: boolean
  windowTypes: PhotoWindowTypeCount[]
  looksFrench: boolean
  frenchPaneNotice: string | null
  obstructions: PhotoObstruction[]
  openings: PhotoOpening[]
  notes: string
}

export type PhotoQuoteSummary = {
  propertyKind: PhotoPropertyKind
  windowCount: number
  paneCount: number
  stories: 1 | 2
  twoStoryWindows: boolean
  frontWindowCount: number
  windowTypes: PhotoWindowTypeCount[]
  looksFrench: boolean
  frenchPaneNotice: string | null
  obstructions: PhotoObstruction[]
  obstructionNotice: string | null
  sides: PhotoSideAnalysis[]
  openings: PhotoOpening[]
  svg: string
}

export type PhotoSlotConfig = {
  id: PhotoSlotId
  label: string
  hint: string
  required: boolean
  allowMultiple: boolean
}

const homeSlots: PhotoSlotConfig[] = [
  {
    id: 'front',
    label: 'Front',
    hint: 'Stand back and capture the full front of the house.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'left',
    label: 'Left side',
    hint: 'Photograph the left side so those windows are counted.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'right',
    label: 'Right side',
    hint: 'Photograph the right side so those windows are counted.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'back',
    label: 'Back',
    hint: 'Capture the back of the home, including patio or yard windows.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'other',
    label: 'Other',
    hint: 'Add extra photos of any other angle, garage, or wing. You can add more than one, up to 8 photos total.',
    required: false,
    allowMultiple: true,
  },
]

const storefrontSlots: PhotoSlotConfig[] = [
  {
    id: 'front',
    label: 'Storefront',
    hint: 'Photograph the full front glass, doors, and display windows.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'left',
    label: 'Left side',
    hint: 'Add the left elevation if it has glass.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'right',
    label: 'Right side',
    hint: 'Add the right elevation if it has glass.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'back',
    label: 'Back',
    hint: 'Add the rear of the building if customers or staff use that glass.',
    required: false,
    allowMultiple: false,
  },
  {
    id: 'other',
    label: 'Other',
    hint: 'Add extra photos so the full window tally is complete. You can add more than one, up to 8 photos total.',
    required: false,
    allowMultiple: true,
  },
]

export function photoSlotsFor(kind: PhotoPropertyKind): PhotoSlotConfig[] {
  return kind === 'home' ? homeSlots : storefrontSlots
}

export function propertyKindLabel(kind: PhotoPropertyKind) {
  return kind === 'home' ? 'Home' : 'Storefront'
}

export function serviceIdForProperty(kind: PhotoPropertyKind) {
  return kind === 'home' ? 'residential' : 'commercial'
}

const obstructionKinds = new Set<PhotoObstructionKind>([
  'bush',
  'tree',
  'structure',
  'other',
])

const windowKindOrder: PhotoWindowKind[] = [
  'french',
  'grid',
  'bay',
  'garden',
  'double-hung',
  'casement',
  'slider',
  'picture',
  'arched',
  'awning',
  'french-door',
  'storefront',
  'entry',
  'partition',
  'ribbon',
  'transom',
  'other',
]

const windowKindLabels: Record<PhotoWindowKind, string> = {
  'double-hung': 'Double-hung',
  casement: 'Casement',
  slider: 'Slider',
  bay: 'Bay',
  garden: 'Garden',
  picture: 'Picture',
  arched: 'Arched',
  awning: 'Awning',
  french: 'French panes',
  grid: 'Interior grid',
  'french-door': 'French doors',
  storefront: 'Storefront',
  entry: 'Entry',
  partition: 'Partition',
  ribbon: 'Ribbon',
  transom: 'Transom',
  other: 'Other',
}

const windowKindAliases: Record<string, PhotoWindowKind> = {
  'double-hung': 'double-hung',
  doublehung: 'double-hung',
  hung: 'double-hung',
  casement: 'casement',
  slider: 'slider',
  sliding: 'slider',
  bay: 'bay',
  'bay-window': 'bay',
  bow: 'bay',
  'bow-window': 'bay',
  garden: 'garden',
  'garden-window': 'garden',
  picture: 'picture',
  arched: 'arched',
  arch: 'arched',
  awning: 'awning',
  french: 'french',
  'french-pane': 'french',
  'french-panes': 'french',
  'french-window': 'french',
  'french-windows': 'french',
  'divided-lite': 'french',
  'divided-light': 'french',
  muntin: 'french',
  grid: 'french',
  grille: 'french',
  'interior-grid': 'french',
  'simulated-grid': 'french',
  'between-glass': 'french',
  gbg: 'french',
  'french-door': 'french-door',
  'french-doors': 'french-door',
  storefront: 'storefront',
  entry: 'entry',
  partition: 'partition',
  ribbon: 'ribbon',
  transom: 'transom',
  'transom-window': 'transom',
  clerestory: 'transom',
  other: 'other',
  door: 'entry',
  'glass-door': 'entry',
  'double-door': 'entry',
  'double-doors': 'entry',
}

const slotIds = new Set<PhotoSlotId>(['front', 'left', 'right', 'back', 'other'])

export function isPhotoSlotId(value: unknown): value is PhotoSlotId {
  return typeof value === 'string' && slotIds.has(value as PhotoSlotId)
}

export function isPhotoPropertyKind(value: unknown): value is PhotoPropertyKind {
  return value === 'home' || value === 'storefront'
}

function asInt(value: unknown, fallback = 0) {
  const next = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(next)) return fallback
  return Math.max(0, Math.min(500, Math.round(next)))
}

function asStories(value: unknown, twoStoryWindows: boolean): 1 | 2 {
  const next = typeof value === 'number' ? value : Number(value)
  if (twoStoryWindows || next >= 2) return 2
  return 1
}

export function photoWindowKindLabel(kind: PhotoWindowKind) {
  return windowKindLabels[kind]
}

function normalizeWindowKind(value: unknown): PhotoWindowKind {
  if (typeof value !== 'string') return 'other'
  const key = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return windowKindAliases[key] ?? 'other'
}

export function parsePhotoWindowTypes(value: unknown): PhotoWindowTypeCount[] {
  if (!Array.isArray(value)) return []
  const merged = new Map<PhotoWindowKind, PhotoWindowTypeCount>()
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const kind = normalizeWindowKind(row.kind ?? row.type ?? row.label)
    const windowCount = asInt(row.windowCount ?? row.count, 0)
    const paneCount = Math.max(windowCount, asInt(row.paneCount, windowCount))
    if (windowCount <= 0 && paneCount <= 0) continue
    const current = merged.get(kind) ?? { kind, windowCount: 0, paneCount: 0 }
    current.windowCount += windowCount || 1
    current.paneCount += paneCount || windowCount || 1
    merged.set(kind, current)
  }
  return windowKindOrder
    .map((kind) => merged.get(kind))
    .filter((item): item is PhotoWindowTypeCount => item != null)
    .map((item) =>
      item.kind === 'french' || item.kind === 'grid'
        ? { ...item, kind: 'french', paneCount: item.windowCount }
        : item,
    )
}

export function mergePhotoWindowTypes(groups: PhotoWindowTypeCount[][]): PhotoWindowTypeCount[] {
  return parsePhotoWindowTypes(groups.flat())
}

export function frenchPaneNotice(looksFrench: boolean) {
  if (!looksFrench) return null
  return 'This is a quote. Some windows look like French panes. Those small squares were counted as one whole pane. French pane glass needs further evaluation, and the price may be more than a standard quote.'
}

function windowLooksFrench(value: unknown, notes: string, windowTypes: PhotoWindowTypeCount[]) {
  if (value === true) return true
  if (windowTypes.some((item) => item.kind === 'french')) return true
  return /\bfrench\b/i.test(notes)
}

export function windowTypeSummary(types: PhotoWindowTypeCount[]): string | null {
  if (types.length === 0) return null
  return types
    .map((item) => {
      const label = photoWindowKindLabel(item.kind)
      const windows = `${item.windowCount} ${label}`
      return item.paneCount !== item.windowCount
        ? `${windows} · ${item.paneCount} panes`
        : windows
    })
    .join(' · ')
}

function parseObstruction(value: unknown): PhotoObstruction | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Record<string, unknown>
  const kindRaw = typeof row.kind === 'string' ? row.kind.toLowerCase() : 'other'
  const kind = obstructionKinds.has(kindRaw as PhotoObstructionKind)
    ? (kindRaw as PhotoObstructionKind)
    : 'other'
  const detail =
    typeof row.detail === 'string' && row.detail.trim()
      ? row.detail.trim().slice(0, 180)
      : `${kind} blocking glass`
  if (isBlindObstruction(kindRaw, detail)) return null
  return {
    kind,
    detail,
    windowsAffected: asInt(row.windowsAffected, 1) || 1,
  }
}

function isBlindObstruction(kind: string, detail: string) {
  return /\b(blind|blinds|shade|shades|shutter|shutters)\b/i.test(`${kind} ${detail}`)
}

export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim()
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const source = fenced?.[1]?.trim() ?? trimmed
  const start = source.indexOf('{')
  const end = source.lastIndexOf('}')
  if (start < 0 || end <= start) {
    throw new Error('The photo analysis did not return usable window counts.')
  }
  return JSON.parse(source.slice(start, end + 1)) as unknown
}

export function parsePhotoSideAnalysis(
  value: unknown,
  slot: PhotoSlotId,
): PhotoSideAnalysis {
  const row = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const twoStoryWindows = row.twoStoryWindows === true || asInt(row.stories) >= 2
  const notes = typeof row.notes === 'string' ? row.notes.trim().slice(0, 280) : ''
  const windowTypes = parsePhotoWindowTypes(row.windowTypes ?? row.windows)
  const looksFrench = windowLooksFrench(
    row.looksFrench ?? row.simulatedGrids,
    notes,
    windowTypes,
  )
  const typeWindows = windowTypes.reduce((sum, item) => sum + item.windowCount, 0)
  const typePanes = windowTypes.reduce((sum, item) => sum + item.paneCount, 0)
  const openings = parsePhotoOpenings(row.openings ?? row.layout)
  const openingPanes = openings.reduce((sum, item) => sum + item.panes, 0)
  const windowCount = openings.length
    ? openingPanes
    : Math.max(asInt(row.windowCount), typeWindows)
  const paneCount = openings.length
    ? looksFrench
      ? openingPanes
      : Math.max(openingPanes, asInt(row.paneCount, openingPanes))
    : looksFrench
      ? Math.max(windowCount, typePanes || windowCount)
      : Math.max(windowCount, asInt(row.paneCount, windowCount), typePanes)
  const resolvedTypes = openings.length ? windowTypesFromOpenings(openings) : windowTypes
  const obstructions = Array.isArray(row.obstructions)
    ? row.obstructions.map(parseObstruction).filter((item): item is PhotoObstruction => item != null)
    : []
  return {
    slot,
    windowCount,
    paneCount,
    stories: asStories(row.stories, twoStoryWindows),
    twoStoryWindows,
    windowTypes: resolvedTypes,
    looksFrench: looksFrench || resolvedTypes.some((item) => item.kind === 'french'),
    frenchPaneNotice: frenchPaneNotice(
      looksFrench || resolvedTypes.some((item) => item.kind === 'french'),
    ),
    obstructions,
    openings,
    notes,
  }
}

export function parsePhotoOpenings(value: unknown): PhotoOpening[] {
  if (!Array.isArray(value)) return []
  const openings: PhotoOpening[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const kind = normalizeWindowKind(row.kind ?? row.type ?? row.label)
    const role: PhotoOpeningRole =
      row.role === 'door' || kind === 'entry' || kind === 'french-door' ? 'door' : 'window'
    const listedPanes = Math.max(
      1,
      asInt(row.panes ?? row.paneCount ?? row.leaves, role === 'door' && isDoubleDoor(row) ? 2 : 1),
    )
    const panes = paneCountForOpening(kind, listedPanes)
    const rowName = String(row.row ?? row.band ?? row.floor ?? '').toLowerCase()
    openings.push({
      role,
      kind: role === 'door' && kind === 'other' ? 'entry' : kind,
      row: rowName.includes('upper') || rowName.includes('transom') || rowName === '2' ? 'upper' : 'main',
      x: asUnit(row.x, 0),
      y: asUnit(row.y, rowName.includes('upper') || rowName.includes('transom') ? 0.04 : 0.28),
      w: Math.max(0.04, asUnit(row.w ?? row.width, 0.16)),
      h: Math.max(0.04, asUnit(row.h ?? row.height, role === 'door' ? 0.62 : 0.22)),
      panes,
      blocked: row.blocked === true,
    })
  }
  return openings
}

function windowTypesFromOpenings(openings: PhotoOpening[]): PhotoWindowTypeCount[] {
  return parsePhotoWindowTypes(
    openings.map((opening) => ({
      kind: opening.kind,
      windowCount: opening.panes,
      paneCount: opening.panes,
    })),
  )
}

function isDoubleDoor(row: Record<string, unknown>) {
  const label = `${row.kind ?? ''} ${row.type ?? ''} ${row.label ?? ''} ${row.role ?? ''}`.toLowerCase()
  return /\bdouble\b/.test(label) || asInt(row.leaves, 0) >= 2
}

function paneCountForOpening(kind: PhotoWindowKind, listedPanes: number) {
  if (kind === 'french' || kind === 'grid') return 1
  if ((kind === 'double-hung' || kind === 'slider') && listedPanes < 2) return 2
  return listedPanes
}

function asUnit(value: unknown, fallback: number) {
  const next = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(next)) return fallback
  if (next > 1 && next <= 100) return Math.min(1, Math.max(0, next / 100))
  return Math.min(1, Math.max(0, next))
}

export function parsePhotoAnalysisText(text: string, slot: PhotoSlotId) {
  return parsePhotoSideAnalysis(extractJsonObject(text), slot)
}

export function obstructionNotice(obstructions: PhotoObstruction[]): string | null {
  if (obstructions.length === 0) return null
  const labels = [...new Set(obstructions.map((item) => item.kind))]
  const listed = labels
    .map((kind) => (kind === 'other' ? 'an object' : `a ${kind}`))
    .join(', ')
  return `This is a quote. Some windows were blocked by ${listed}, so the price may vary in person.`
}

export function aggregatePhotoAnalyses(
  propertyKind: PhotoPropertyKind,
  sides: PhotoSideAnalysis[],
): PhotoQuoteSummary {
  const windowCount = sides.reduce((sum, side) => sum + side.windowCount, 0)
  const paneCount = sides.reduce((sum, side) => sum + side.paneCount, 0)
  const twoStoryWindows = sides.some((side) => side.twoStoryWindows || side.stories === 2)
  const stories: 1 | 2 = twoStoryWindows ? 2 : 1
  const frontWindowCount = sides
    .filter((side) => side.slot === 'front')
    .reduce((sum, side) => sum + side.windowCount, 0)
  const openings = sides.flatMap((side) => side.openings)
  const windowTypes = mergePhotoWindowTypes(sides.map((side) => side.windowTypes))
  const looksFrench = sides.some((side) => side.looksFrench)
  const frenchNotice =
    sides.map((side) => side.frenchPaneNotice).find((notice) => notice) ??
    frenchPaneNotice(looksFrench)
  const obstructions = sides.flatMap((side) => side.obstructions)
  const summary: PhotoQuoteSummary = {
    propertyKind,
    windowCount,
    paneCount,
    stories,
    twoStoryWindows,
    frontWindowCount,
    windowTypes,
    looksFrench,
    frenchPaneNotice: frenchNotice,
    obstructions,
    obstructionNotice: obstructionNotice(obstructions),
    sides,
    openings,
    svg: '',
  }
  return summary
}

export function photoQuoteComment(summary: PhotoQuoteSummary) {
  const lines = [
    `Photo quote · ${propertyKindLabel(summary.propertyKind)}`,
    `${summary.paneCount} panes · ${summary.stories}-story`,
    summary.twoStoryWindows ? 'Two-story windows identified.' : 'Single-story windows identified.',
  ]
  if (summary.frenchPaneNotice) lines.push(summary.frenchPaneNotice)
  if (summary.obstructionNotice) lines.push(summary.obstructionNotice)
  for (const item of summary.obstructions) {
    lines.push(`Obstruction: ${item.detail}`)
  }
  return lines.join('\n')
}

export function photoAnalysisPrompt(kind: PhotoPropertyKind, slot: PhotoSlotId) {
  const property = kind === 'home' ? 'residential home' : 'commercial storefront or building'
  return `You are surveying a ${property} for a window-cleaning quote.
Analyze this ${slot} photo and return JSON only, with no markdown.

Survey method, used for every photo:
1. Read the facade as a measured elevation, left to right and top to bottom.
2. Split the glass into bands: upper/transom band, main band, and door band.
3. Count every pane of glass. A pane is one sash or one sheet of glass a cleaner would wipe, not one framed window set.
4. A double-hung with an upper and lower sash is 2 panes. A slider with two sashes is 2 panes. Two windows side by side are 2 panes.
5. Do not skip glass just because it sits above the doors or above the main windows. Transoms and clerestory panes count.
6. Count each glass door leaf. Double glass doors count as 2.
7. Count the windows on each side of the doors.
8. Do not count muntin squares, colonial grids, interior grids, or blind slats as extra panes. French grids stay 1 whole pane. The meeting rail of a double-hung is not a French grid.
9. Ignore blinds, shades, and shutters. Horizontal or vertical blind lines are not panes and not obstructions.
10. Totals must match the openings list. The quote comes from that list.

Example of the reasoning, not a template to copy:
- 3 transoms across the top
- 1 window left of the doors, double glass doors in the center, 1 window right of the doors
- Total = 3 + 1 + 2 + 1 = 7 glass units

Residential quotes price each window at $12 outside. Inside glass is $8 per window.
Commercial quotes price each counted glass unit as a pane.
Identify whether the glass is single-story or two-story. A transom band on a one-story storefront is still one story.
Flag any glass blocked by a bush, tree, structure, vehicle, sign, snow pile, or other object. Ignore blinds, shades, and shutters.

Return exactly this shape:
{
  "windowCount": number,
  "paneCount": number,
  "stories": 1 or 2,
  "twoStoryWindows": boolean,
  "looksFrench": boolean,
  "windowTypes": [{ "kind": "double-hung" | "casement" | "slider" | "bay" | "garden" | "picture" | "arched" | "awning" | "french" | "french-door" | "storefront" | "entry" | "partition" | "ribbon" | "transom" | "other", "windowCount": number, "paneCount": number }],
  "openings": [{ "role": "window" | "door", "kind": "double-hung" | "casement" | "slider" | "bay" | "garden" | "picture" | "arched" | "awning" | "french" | "french-door" | "storefront" | "entry" | "partition" | "ribbon" | "transom" | "other", "row": "upper" | "main", "x": number, "y": number, "w": number, "h": number, "panes": number, "blocked": boolean }],
  "obstructions": [{ "kind": "bush" | "tree" | "structure" | "other", "detail": string, "windowsAffected": number }],
  "notes": string
}

Openings:
- List every counted glass unit, or one double-door opening with panes 2.
- x, y, w, h are 0 to 1 positions on this side of the building, origin top-left.
- row is upper for transoms or second-story glass, otherwise main.
- panes is the number of glass sashes in that opening. Double-hung and slider openings usually use panes 2. Double glass doors use panes 2. Bay faces may use panes greater than 1.
- One framed window set with two panes must use panes 2, not panes 1.

Window types:
- french: any window that looks French, with small squares, muntins, colonial grids, or similar divisions. Count each of those windows as 1 whole pane.
- bay: Bay or bow windows that project from the wall. Count each face as a pane.
- garden: Garden windows that project out with glass on the front, sides, and top or shelf.
- transom: glass above a door or window. Count each framed transom pane.
- entry or french-door: glass doors. Count each leaf.
- storefront, partition, ribbon: commercial glass.
- double-hung: upper and lower sash. Count 2 panes unless the photo clearly shows a different sash count.
- slider: count each sliding sash. A two-sash slider is 2 panes.
- casement, picture, arched, awning: use these when they match. A picture window is usually 1 pane.
- other: only if none of the types fit.

French pane rule:
- If a window looks French, set looksFrench to true and kind to french.
- Count that window as 1 whole pane, even if you see many small squares.
- Do not try to decide whether the lines are true divided lites or interior grids.
- Do not mark a double-hung or slider as French just because it has two sashes or a meeting rail.

Rules:
- Count only glass visible in this photo. Do not invent hidden sides.
- paneCount must equal the sum of opening panes.
- windowCount and paneCount must equal the sum of opening panes.
- For french windows, paneCount equals windowCount.
- If a window is partly blocked, still count it and list the obstruction.
- Do not list blinds, shades, or shutters as obstructions.
- If you see two rows of occupied windows or upper-story glass, set stories to 2 and twoStoryWindows to true.
- If this is not a building photo, set counts to 0 and explain in notes.
- Keep notes short, and mention the band-by-band count.`
}
