import { STARTER_BOOKS, STATUS_LABELS } from './books'

export const STORAGE_KEY = 'shelf.reading-list.v1'

function isStoredBook(book) {
  return book
    && typeof book.id === 'string'
    && typeof book.title === 'string'
    && typeof book.author === 'string'
    && Object.hasOwn(STATUS_LABELS, book.status)
}

export function saveBooks(books) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
}

export function loadBooks() {
  const stored = window.localStorage.getItem(STORAGE_KEY)

  if (stored === null) {
    const books = STARTER_BOOKS.map((book) => ({ ...book }))
    saveBooks(books)
    return books
  }

  const books = JSON.parse(stored)

  if (!Array.isArray(books) || !books.every(isStoredBook)) {
    throw new Error('The saved reading list is not in a valid format.')
  }

  return books
}
