<script setup lang="ts">
import { computed } from "vue";
import { useData, useRoute, withBase } from "vitepress";
import VPDoc from "vitepress/dist/client/theme-default/components/VPDoc.vue";
import { formatDate, getPage, getPages, tagsUrl } from "../utils";
import Sidebar from "./Sidebar.vue";
import Icon from "../components/Icon.vue";

const route = useRoute();
const { theme } = useData();
const post = computed(() => getPage(route.path));
const posts = computed(() => getPages(theme.value));
const index = computed(() => posts.value.findIndex(p => p === post.value));
const neighbours = computed(() => [
  { post: posts.value[index.value - 1], name: "上一篇" },
  { post: posts.value[index.value + 1], name: "下一篇" },
]);
</script>

<template>
  <div class="article-shell">
    <Sidebar :posts="posts" :current="post" />
    <VPDoc>
      <template #doc-before>
        <div v-if="post" class="doc-meta">
          <a :href="withBase('/')">{{ post.group }}</a>
          <time><Icon name="calendar" />{{ formatDate(post.date) }}</time>
          <span v-if="post.update !== post.date">更新于 {{ formatDate(post.update) }}</span>
          <a v-for="tag in post.frontmatter.tags" :key="tag" :href="tagsUrl(tag)">#{{ tag }}</a>
        </div>
      </template>
      <template #doc-after>
        <nav v-if="index >= 0" class="neighbours" aria-label="相邻笔记">
          <template v-for="({ post: item, name }, i) of neighbours" :key="name">
            <a v-if="item" :href="withBase(item.url)" :class="{ newer: !i }">
              <small><Icon :name="i ? 'next' : 'prev'" />{{ name }}</small>
              {{ item.title }}
            </a>
          </template>
        </nav>
      </template>
    </VPDoc>
  </div>
</template>

<style scoped>
.article-shell { max-width: 1480px; margin: 0 auto; }
.doc-meta, .doc-meta time, .neighbours, .neighbours small { display: flex; align-items: center; }
.doc-meta { font-size: 13px; color: var(--text-1); gap: 8px 15px; flex-wrap: wrap; margin-bottom: 16px; }
.doc-meta :first-child:is(a) { font: 700 14px var(--jet); color: var(--neon-yellow); }
.doc-meta time { gap: 6px; font: 13px var(--jet); }
.doc-meta svg, .neighbours svg { width: 15px; }
.doc-meta a:hover, .neighbours a:hover { color: var(--neon-yellow); }
.neighbours { align-items: stretch; gap: 12px; }
.neighbours a { flex: 1; padding: 16px; border: 1px solid var(--line); background: var(--bg-1); border-radius: 8px; }
.neighbours a:not(.newer) { text-align: right; }
.neighbours a:not(.newer) small { flex-direction: row-reverse; }
.neighbours small { gap: 6px; color: var(--text-1); margin-bottom: 8px; }
@media (min-width: 960px) {
  .article-shell { display: grid; grid-template-columns: 258px minmax(0,1fr); }
}
@media (max-width: 600px) { .neighbours { flex-direction: column; } }
</style>
