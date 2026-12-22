<script setup lang="ts">
import { computed } from "vue";
import { useData } from "vitepress";
import { getPages, useFilter } from "../utils";
import PageList from "../components/PageList.vue";

const { theme } = useData();
const tag = useFilter("tag");
const pages = computed(() => getPages(theme.value));
const tags = computed(() => {
  const counts = new Map<string, number>();
  for (const page of pages.value) {
    for (const key of page.frontmatter.tags ?? []) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
});
const matches = computed(() => tag.value
  ? pages.value.filter(page => page.frontmatter.tags?.includes(tag.value))
  : pages.value);
</script>

<template>
  <main class="frame inner-page">
    <h1 class="section-title">{{ tag ? '#' + tag : '标签' }}<small>{{ matches.length }} 篇笔记</small></h1>
    <PageList :pages="matches">
      <nav class="filters tag-filters" aria-label="按标签筛选">
        <button type="button" :aria-pressed="!tag" @click="tag = ''">全部</button>
        <button v-for="[key, count] of tags" :key="key" type="button"
          :aria-pressed="key === tag" @click="tag = key">#{{ key }} <small>{{ count }}</small></button>
      </nav>
    </PageList>
  </main>
</template>
