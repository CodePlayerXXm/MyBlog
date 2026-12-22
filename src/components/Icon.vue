<script setup lang="ts">
const icons = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z',
  tags: 'M3 3h8l10 10-8 8L3 11z M7.5 7.5h.1',
  archive: 'M3 4h18v4H3z M5 8v12h14V8 M10 12h4',
  folder: 'M3 5h7l2 2h9v13H3z',
  note: 'M5 2.5h9L19 8v13.5H5z M14 3v5h5 M9 12h6 M9 16h5',
  rss: 'M5 19h.1M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 5h1M3 12h1M3 19h1M8 5h13M8 12h13M8 19h13',
  menu: 'M2 6h20M2 12h20M2 18h20',
  close: 'M5 5l14 14M5 19 19 5',
  calendar: 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4',
  arrow: 'M5 19 19 5M5 5h14v14',
  next: 'M4 12h16M13 5l7 7-7 7',
  prev: 'M20 12H4M11 5l-7 7 7 7',
  up: 'M12 20V4 M5 11l7-7 7 7',
  edit: 'm15 5 4 4 M4 20l5-1L21 7l-4-4L5 15z',
  terminal: 'M3 5l7 7-7 7M12 19h9',
  motion: 'M2 12h3l3-8 5 16 3-12 2 4h4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
};
defineProps<{ name: keyof typeof icons }>();
</script>

<template>
  <svg class="glyph" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path :d="icons[name]" />
  </svg>
</template>
<style scoped>
.glyph { flex: none; }
</style>
