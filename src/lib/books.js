export const STATUSES = [
  { value: 'to-read', label: 'To read' },
  { value: 'reading', label: 'Reading' },
  { value: 'finished', label: 'Finished' },
]

export const STATUS_LABELS = Object.fromEntries(
  STATUSES.map((status) => [status.value, status.label]),
)

export const STARTER_BOOKS = [
  {
    id: 'starter-quiet-things',
    title: 'A Field Guide to Quiet Things',
    author: 'Rowan Bennett',
    status: 'reading',
  },
  {
    id: 'starter-cartographers-garden',
    title: "The Cartographer's Garden",
    author: 'Elena Marlow',
    status: 'to-read',
  },
  {
    id: 'starter-night-train',
    title: 'The Night Train to Bellweather',
    author: 'Clara Wren',
    status: 'finished',
  },
]

export function createBook({ title, author, status }) {
  const id = globalThis.crypto?.randomUUID?.()
    ?? `book-${Date.now()}-${Math.random().toString(16).slice(2)}`

  return {
    id,
    title: title.trim(),
    author: author.trim(),
    status,
  }
}
