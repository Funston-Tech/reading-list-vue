<script setup>
import { onMounted, ref } from 'vue'
import { STATUSES } from '../lib/books'

const props = defineProps({
  book: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['save', 'cancel'])
const title = ref(props.book?.title ?? '')
const author = ref(props.book?.author ?? '')
const status = ref(props.book?.status ?? 'to-read')
const error = ref('')
const titleInput = ref(null)
const editor = ref(null)

onMounted(() => {
  titleInput.value?.focus({ preventScroll: true })
  editor.value?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' })
})

function submitForm() {
  if (!title.value.trim() || !author.value.trim()) {
    error.value = 'Add both a title and an author before saving.'
    return
  }

  emit('save', {
    title: title.value,
    author: author.value,
    status: status.value,
  })
}
</script>

<template>
  <section ref="editor" class="editor" aria-labelledby="editor-title">
    <div class="editor-heading">
      <div>
        <p class="eyebrow">{{ book ? 'UPDATE THE DETAILS' : 'ADD TO YOUR SHELF' }}</p>
        <h2 id="editor-title">{{ book ? 'Edit book' : 'A new book to look forward to' }}</h2>
      </div>
      <button class="icon-button" type="button" aria-label="Close editor" @click="emit('cancel')">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
    </div>

    <form class="book-form" @submit.prevent="submitForm">
      <div class="field field-title">
        <label for="book-title">Title</label>
        <input
          id="book-title"
          ref="titleInput"
          v-model="title"
          type="text"
          autocomplete="off"
          placeholder="What’s the book called?"
          required
          @input="error = ''"
        />
      </div>

      <div class="field">
        <label for="book-author">Author</label>
        <input
          id="book-author"
          v-model="author"
          type="text"
          autocomplete="off"
          placeholder="Who wrote it?"
          required
          @input="error = ''"
        />
      </div>

      <div class="field field-status">
        <label for="book-status">Status</label>
        <select id="book-status" v-model="status">
          <option v-for="option in STATUSES" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>

      <p v-if="error" class="form-error" role="alert">{{ error }}</p>

      <div class="form-actions">
        <button class="button button-secondary" type="button" @click="emit('cancel')">Cancel</button>
        <button class="button button-primary" type="submit">
          {{ book ? 'Save changes' : 'Add book' }}
        </button>
      </div>
    </form>
  </section>
</template>
