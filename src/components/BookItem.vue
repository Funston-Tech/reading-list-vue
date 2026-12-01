<script setup>
import { STATUS_LABELS, STATUSES } from '../lib/books'

defineProps({
  book: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['edit', 'remove', 'status-change'])
</script>

<template>
  <article class="book-card" :data-status="book.status">
    <div class="book-mark" aria-hidden="true">
      <span>{{ book.title.charAt(0).toUpperCase() }}</span>
    </div>

    <div class="book-details">
      <span class="status-label">
        <span class="status-dot" aria-hidden="true"></span>
        {{ STATUS_LABELS[book.status] }}
      </span>
      <h3>{{ book.title }}</h3>
      <p>by {{ book.author }}</p>
    </div>

    <div class="book-controls">
      <label class="sr-only" :for="`status-${book.id}`">Status for {{ book.title }}</label>
      <select
        :id="`status-${book.id}`"
        class="status-select"
        :value="book.status"
        @change="emit('status-change', $event.target.value)"
      >
        <option v-for="option in STATUSES" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>

      <div class="book-actions">
        <button type="button" class="text-button" @click="emit('edit')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14.5 5.5 4 4M4 20l4.5-1 10-10a2.8 2.8 0 0 0-4-4l-10 10L4 20Z" />
          </svg>
          Edit
        </button>
        <button type="button" class="text-button remove-button" @click="emit('remove')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
          </svg>
          Remove
        </button>
      </div>
    </div>
  </article>
</template>
