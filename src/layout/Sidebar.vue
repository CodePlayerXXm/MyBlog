<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { withBase } from "vitepress";
import type { Page } from "../types";
import Icon from "../components/Icon.vue";

const props = defineProps<{ posts: Page[]; current?: Page }>();
const open = ref(false);
const groups = computed(() => {
  const result = new Map<string, Page[]>();
  for (const post of props.posts) {
    if (!result.has(post.group)) result.set(post.group, []);
    result.get(post.group)!.push(post);
  }
  for (const pages of result.values()) {
    pages.sort((a, b) => (b.frontmatter.order ?? 0) - (a.frontmatter.order ?? 0));
  }
  return result;
});
watch(() => props.current, () => { open.value = false; });
</script>

<template>
  <aside class="shelf" @keydown.esc="open = false">
    <button type="button" aria-controls="notebook" :aria-expanded="open" @click="open = !open">
      <Icon :name="open ? 'close' : 'list'" /> 笔记目录
    </button>
    <nav id="notebook" aria-label="笔记目录" :class="{ open }">
      <details v-for="[key, pages] of groups" :key="key" :open="current?.group === key">
        <summary>{{ key }}<small>{{ pages.length }}</small></summary>
        <a v-for="page of pages" :key="page.url" :href="withBase(page.url)"
          :aria-current="current?.url === page.url ? 'page' : undefined" @click="open = false">
          {{ page.title }}
        </a>
      </details>
    </nav>
  </aside>
</template>

<style scoped>
.shelf { border-bottom: 1px solid var(--line); background: var(--bg-0); }
button { display: flex; gap: 8px; align-items: center; font-size: 14px; padding: 12px var(--gutter); }
button svg { width: 17px; color: var(--neon-yellow); }
nav { display: none; max-height: 60dvh; overflow: auto; padding: 0 var(--gutter) 24px; }
nav.open { display: block; }
summary {
  position: relative; cursor: pointer; padding: 11px 0; font: 600 15px/1.5 var(--vp-font-family-base);
  list-style: none;
}
summary::-webkit-details-marker { display: none; }
summary::after { content: "+"; color: var(--text-2); position: absolute; right: 6px; }
details[open] summary::after { content: "−"; }
small { font: 12px var(--jet); color: var(--text-2); margin-left: 8px; }
a { display: block; color: var(--text-1); font-size: 14px; border-left: 1px solid var(--line); padding: 8px 12px; line-height: 1.6; }
a:hover, summary:hover { color: white; }
a[aria-current] { color: var(--neon-yellow); border-color: currentColor; background: #ffe0300b; }
@media(min-width: 960px) {
  button { display: none; }
  .shelf { position: sticky; top: calc(var(--vp-nav-height) + 1px); height: calc(100dvh - var(--vp-nav-height)); border: none; border-right: 1px solid var(--line); }
  nav { display: block; padding: 36px 20px 60px 26px; max-height: 100%; }
}
</style>
