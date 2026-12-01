<script setup>
import { computed, ref, watch } from 'vue'
import BookForm from './components/BookForm.vue'
import BookItem from './components/BookItem.vue'
import { createBook, STATUSES } from './lib/books'
import { loadBooks, saveBooks } from './lib/storage'

const books = ref([])
const activeFilter = ref('all')
const editorOpen = ref(false)
const editingId = ref(null)
const notice = ref('')
const storageError = ref('')

try {
  books.value = loadBooks()
} catch {
  storageError.value = 'Your saved list could not be opened. Changes will be tried again when you update the list.'
}

const editingBook = computed(() => (
  books.value.find((book) => book.id === editingId.value) ?? null
))
const readingCount = computed(() => books.value.filter((book) => book.status === 'reading').length)
const finishedCount = computed(() => books.value.filter((book) => book.status === 'finished').length)
const toReadCount = computed(() => books.value.filter((book) => book.status === 'to-read').length)
const filteredBooks = computed(() => (
  activeFilter.value === 'all'
    ? books.value
    : books.value.filter((book) => book.status === activeFilter.value)
))
const finishedPercent = computed(() => (
  books.value.length ? Math.round((finishedCount.value / books.value.length) * 100) : 0
))
const filters = computed(() => [
  { value: 'all', label: 'All books', count: books.value.length },
  ...STATUSES.map((status) => ({
    ...status,
    count: books.value.filter((book) => book.status === status.value).length,
  })),
])

watch(books, (updatedBooks) => {
  try {
    saveBooks(updatedBooks)
    storageError.value = ''
  } catch {
    storageError.value = 'This browser could not save your latest change. Check that local storage is available.'
  }
}, { deep: true })

function openAddForm() {
  editingId.value = null
  editorOpen.value = true
  notice.value = ''
}

function openEditForm(book) {
  editingId.value = book.id
  editorOpen.value = true
  notice.value = ''
}

function closeEditor() {
  editorOpen.value = false
  editingId.value = null
}

function saveBook(details) {
  if (editingId.value) {
    const index = books.value.findIndex((book) => book.id === editingId.value)
    if (index !== -1) {
      books.value[index] = { ...books.value[index], ...details }
      books.value[index].title = books.value[index].title.trim()
      books.value[index].author = books.value[index].author.trim()
      notice.value = `${books.value[index].title} was updated.`
    }
  } else {
    const book = createBook(details)
    books.value.push(book)
    activeFilter.value = 'all'
    notice.value = `${book.title} was added to your shelf.`
  }

  closeEditor()
}

function removeBook(book) {
  books.value = books.value.filter((item) => item.id !== book.id)
  if (editingId.value === book.id) closeEditor()
  notice.value = `${book.title} was removed from your shelf.`
}

function changeStatus(book, status) {
  if (!STATUSES.some((option) => option.value === status)) return
  book.status = status
  notice.value = `${book.title} moved to ${STATUSES.find((option) => option.value === status).label}.`
}
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to reading list</a>

  <div class="app-shell">
    <header class="site-header">
      <a class="brand" href="#main-content" aria-label="Shelf home">
        <svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true">
          <path d="M5 8c6-1.5 11-.5 15 3v23c-4-3.5-9-4.5-15-3V8Zm30 0c-6-1.5-11-.5-15 3v23c4-3.5 9-4.5 15-3V8Z" />
        </svg>
        <span>shelf<span class="brand-period">.</span></span>
      </a>
      <div class="local-note">
        <span class="local-dot" aria-hidden="true"></span>
        Saved on this device
      </div>
    </header>

    <main id="main-content">
      <section class="hero" aria-labelledby="page-title">
        <div class="hero-copy">
          <p class="eyebrow">YOUR PERSONAL READING LIST</p>
          <h1 id="page-title">Make room for<br /><em>good books.</em></h1>
          <p class="hero-description">
            Keep track of what’s next, what you’re reading, and the stories you’ve finished.
          </p>
          <button class="button button-primary add-book-button" type="button" @click="openAddForm">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            Add a book
          </button>
        </div>

        <aside class="shelf-summary" aria-label="Reading list summary">
          <div class="summary-topline">
            <span>ON YOUR SHELF</span>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M5 7h6v20H5V7Zm8 3h6v17h-6V10Zm8-5 6-1 4 20-6 1-4-20Z" />
            </svg>
          </div>
          <div class="summary-count">
            <strong>{{ books.length }}</strong>
            <span>{{ books.length === 1 ? 'book' : 'books' }}</span>
          </div>
          <div class="summary-progress" aria-hidden="true">
            <span :style="{ width: `${finishedPercent}%` }"></span>
          </div>
          <div class="summary-footer">
            <span>{{ readingCount }} in progress</span>
            <span>{{ finishedCount }} finished</span>
          </div>
        </aside>
      </section>

      <p v-if="storageError" class="storage-error" role="alert">{{ storageError }}</p>

      <BookForm
        v-if="editorOpen"
        :key="editingId ?? 'new-book'"
        :book="editingBook"
        @save="saveBook"
        @cancel="closeEditor"
      />

      <section class="library" aria-labelledby="library-title">
        <div class="library-heading">
          <div>
            <p class="eyebrow">AT A GLANCE</p>
            <h2 id="library-title">Your library</h2>
          </div>
          <p>{{ toReadCount }} {{ toReadCount === 1 ? 'book' : 'books' }} waiting to be read</p>
        </div>

        <div class="filter-bar" role="group" aria-label="Filter books by status">
          <button
            v-for="filter in filters"
            :key="filter.value"
            class="filter-button"
            :class="{ active: activeFilter === filter.value }"
            type="button"
            :aria-pressed="activeFilter === filter.value"
            @click="activeFilter = filter.value"
          >
            {{ filter.label }}
            <span>{{ filter.count }}</span>
          </button>
        </div>

        <div v-if="notice" class="notice" role="status">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
          {{ notice }}
        </div>

        <div v-if="filteredBooks.length" class="book-list">
          <BookItem
            v-for="book in filteredBooks"
            :key="book.id"
            :book="book"
            @edit="openEditForm(book)"
            @remove="removeBook(book)"
            @status-change="changeStatus(book, $event)"
          />
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48">
              <path d="M9 10c7-2 12-1 15 3v27c-4-4-9-5-15-3V10Zm30 0c-7-2-12-1-15 3v27c4-4 9-5 15-3V10Z" />
              <path d="M18 5h12" />
            </svg>
          </div>
          <h3>{{ books.length ? 'Nothing on this shelf yet' : 'Your shelf is ready' }}</h3>
          <p v-if="books.length">Try another filter, or add a book with this status.</p>
          <p v-else>Add a title and start a reading list that’s entirely yours.</p>
          <button class="button button-primary" type="button" @click="openAddForm">
            {{ books.length ? 'Add a book' : 'Add your first book' }}
          </button>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <p>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="10" width="14" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
        Your list stays in this browser. No account needed.
      </p>
      <span>One shelf, many stories.</span>
    </footer>
  </div>
</template>
