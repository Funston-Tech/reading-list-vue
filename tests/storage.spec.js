import { beforeEach, describe, expect, it } from 'vitest'
import { STARTER_BOOKS } from '../src/lib/books'
import { loadBooks, saveBooks, STORAGE_KEY } from '../src/lib/storage'

describe('reading list storage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('seeds and saves three books on first use', () => {
    const books = loadBooks()

    expect(books).toHaveLength(3)
    expect(books).toEqual(STARTER_BOOKS)
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY))).toEqual(books)
  })

  it('returns previously saved changes', () => {
    const saved = [{ ...STARTER_BOOKS[0], title: 'An Updated Title' }]
    saveBooks(saved)

    expect(loadBooks()).toEqual(saved)
  })

  it('keeps an intentionally empty list empty', () => {
    saveBooks([])

    expect(loadBooks()).toEqual([])
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY))).toEqual([])
  })

  it('rejects malformed saved data', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not valid json')
    expect(() => loadBooks()).toThrow()

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([{ title: 'Incomplete' }]))
    expect(() => loadBooks()).toThrow('valid format')
  })
})
