<script setup lang="ts">
import { useData, withBase } from "vitepress";
import { computed } from "vue";
import { formatDate, getPages } from "../utils";
import type { Page } from "../types";
import Icon from "../components/Icon.vue";

const { theme } = useData();
const pages = computed(() => getPages(theme.value));
const years = computed(() => {
  const map = new Map<string, Page[]>();
  for (const page of pages.value) {
    const year = formatDate(page.date, "YYYY");
    if (!map.has(year)) map.set(year, []);
    map.get(year)!.push(page);
  }
  return map;
});
</script>

<template>
  <main class="frame inner-page archive">
    <h1 class="section-title">归档<small>{{ pages.length }} 篇笔记</small></h1>
    <section v-for="[year, posts] of years" :key="year">
      <h2>{{ year }}</h2>
      <div>
        <a v-for="post in posts" :key="post.url" :href="withBase(post.url)">
          <time>{{ formatDate(post.date, "MM-DD") }}</time>
          <span>{{ post.title }}</span><small>{{ post.group }}</small><Icon name="arrow" />
        </a>
      </div>
    </section>
  </main>
</template>

<style scoped>
.archive { max-width: 1000px; }
section { display: grid; grid-template-columns: 17% 1fr; gap: 24px; margin-top: 42px; }
h2 { font: bold 34px/1.6 var(--jet); color: var(--neon-yellow); }
a { display: flex; align-items: center; gap: 20px; padding: 17px 0; border-bottom: 1px solid var(--line); }
time, small { color: var(--text-2); font: 13px var(--jet); flex: none; }
small { margin-left: auto; }
a span { font-weight: 600; }
a svg { width: 15px; color: var(--text-2); }
a:hover, a:hover svg { color: var(--neon-yellow); }
@media(max-width: 767px) {
  section { display: block; margin-top: 22px; }
  a { gap: 14px; font-size: 15px; }
  a svg { margin-left: auto; }
  a small { display: none; }
}
</style>
