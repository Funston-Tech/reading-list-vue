import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../src/App.vue'
import { STORAGE_KEY } from '../src/lib/storage'

let wrapper

function findCard(title) {
  return wrapper.findAll('.book-card').find((card) => card.text().includes(title))
}

function storedBooks() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY))
}

describe('reading list round trip', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    wrapper?.unmount()
    wrapper = null
    document.body.innerHTML = ''
  })

  it('adds, edits, changes status, and restores the book after a reload', async () => {
    wrapper = mount(App, { attachTo: document.body })
    expect(wrapper.findAll('.book-card')).toHaveLength(3)

    await wrapper.find('.add-book-button').trigger('click')
    await wrapper.find('#book-title').setValue('The Glass Observatory')
    await wrapper.find('#book-author').setValue('Mira Ellery')
    await wrapper.find('#book-status').setValue('reading')
    await wrapper.find('form').trigger('submit')

    expect(findCard('The Glass Observatory')).toBeDefined()
    expect(storedBooks()).toHaveLength(4)
    expect(storedBooks().at(-1)).toMatchObject({
      title: 'The Glass Observatory',
      author: 'Mira Ellery',
      status: 'reading',
    })

    await findCard('The Glass Observatory').find('.text-button').trigger('click')
    expect(wrapper.find('#editor-title').text()).toBe('Edit book')
    await wrapper.find('#book-title').setValue('The Glass Observatory at Dawn')
    await wrapper.find('#book-author').setValue('Mira J. Ellery')
    await wrapper.find('#book-status').setValue('finished')
    await wrapper.find('form').trigger('submit')

    const editedCard = findCard('The Glass Observatory at Dawn')
    expect(editedCard.text()).toContain('Mira J. Ellery')
    await editedCard.find('.status-select').setValue('to-read')

    const savedBook = storedBooks().find((book) => book.title === 'The Glass Observatory at Dawn')
    expect(savedBook.status).toBe('to-read')

    wrapper.unmount()
    wrapper = mount(App, { attachTo: document.body })

    const restoredCard = findCard('The Glass Observatory at Dawn')
    expect(restoredCard).toBeDefined()
    expect(restoredCard.text()).toContain('Mira J. Ellery')
    expect(restoredCard.find('.status-select').element.value).toBe('to-read')
  })

  it('removes every book and does not reseed the empty shelf after a reload', async () => {
    wrapper = mount(App, { attachTo: document.body })

    while (wrapper.findAll('.book-card').length) {
      await wrapper.find('.book-card .remove-button').trigger('click')
    }

    expect(wrapper.findAll('.book-card')).toHaveLength(0)
    expect(wrapper.find('.empty-state').text()).toContain('Your shelf is ready')
    expect(storedBooks()).toEqual([])

    wrapper.unmount()
    wrapper = mount(App, { attachTo: document.body })

    expect(wrapper.findAll('.book-card')).toHaveLength(0)
    expect(wrapper.find('.empty-state').text()).toContain('Add your first book')
    expect(storedBooks()).toEqual([])
  })

  it('filters the visible books without changing the saved list', async () => {
    wrapper = mount(App)
    const allFilter = wrapper.findAll('.filter-button')[0]
    const readingFilter = wrapper.findAll('.filter-button')[2]

    await readingFilter.trigger('click')
    expect(wrapper.findAll('.book-card')).toHaveLength(1)
    expect(wrapper.find('.book-card').text()).toContain('A Field Guide to Quiet Things')

    await allFilter.trigger('click')
    expect(wrapper.findAll('.book-card')).toHaveLength(3)
    expect(storedBooks()).toHaveLength(3)
  })
})
