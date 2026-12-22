<script setup lang="ts">
import { useLocalStorage } from "@vueuse/core";
import { withBase } from "vitepress";
import type { Page } from "../types";
import { formatDate, formatDesc, tagsUrl } from "../utils";
import Icon from "./Icon.vue";
import WaveCover from "./WaveCover.vue";

defineProps<{ pages: Page[] }>();
const list = useLocalStorage("ethan-list", false, { initOnMounted: true });
const art: Record<string, string> = {
  "/AI/EffectiveContextEngineering": "context",
  "/AI/gemini-api-tool-retrieval": "gemini",
  "/AI/BuildingEffectiveAgents": "agents",
  "/CSS/Flex": "chip",
  "/CSS/Grid": "layers",
  "/AI/autoGPT": "sunset",
  "/AI/LLM_OMC": "chip",
  "/AI/LangChain": "layers",
  "/AI/AssistantsApi": "agents",
  "/AI/RAGembeddings": "context",
  "/AI/FunctionCalling": "gemini",
};
function cover(page: Page) {
  const custom = page.frontmatter.cover;
  if (custom) {
    const image = typeof custom === "string" ? custom : custom.image;
    if (image) return withBase(image);
  }
  const key = page.url.replace(/\.html$/, "");
  return art[key] ? withBase("/art/" + art[key] + ".webp") : undefined;
}
</script>

<template>
  <div class="list-tools">
    <slot />
    <div class="mode" role="group" aria-label="显示方式">
      <button type="button" title="卡片视图" aria-label="卡片视图" :aria-pressed="!list" @click="list = false"><Icon name="grid" /></button>
      <button type="button" title="列表视图" aria-label="列表视图" :aria-pressed="list" @click="list = true"><Icon name="list" /></button>
    </div>
  </div>
  <div class="pages" :class="{ compact: list }">
    <article v-for="(page, index) of pages" :key="page.url" class="post-entry">
      <div class="art">
        <img v-if="cover(page)" :src="cover(page)" alt="" width="764" height="337" :loading="index < 3 ? 'eager' : 'lazy'" />
        <WaveCover v-else :path="page.url" />
        <span class="category">{{ page.group }}</span>
      </div>
      <div class="entry-body">
        <div class="byline">
          <time :datetime="new Date(page.date).toISOString()"><Icon name="calendar" />{{ formatDate(page.date) }}</time>
          <a v-for="tag in page.frontmatter.tags" :key="tag" :href="tagsUrl(tag)">#{{ tag }}</a>
        </div>
        <h2><a class="entry-link" :href="withBase(page.url)">{{ page.title }}</a></h2>
        <p v-if="page.desc" class="excerpt">{{ formatDesc(page.desc) }}</p>
      </div>
    </article>
  </div>
  <p v-if="!pages.length" class="empty" role="status">没有匹配的笔记，试试其他分类或标签。</p>
</template>

<style scoped>
.list-tools { display: flex; align-items: start; gap: 22px; margin-bottom: 24px; }
.mode { display: flex; margin-left: auto; gap: 2px; }
.mode button {
  width: 36px; height: 36px; border-radius: 6px; display: grid; place-items: center;
  color: var(--text-2);
}
.mode svg { width: 18px; height: 18px; }
.mode button:hover { color: white; }
.mode button[aria-pressed=true] { color: var(--neon-yellow); background: var(--bg-2); }
.pages { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 26px 24px; }
.post-entry {
  position: relative; border-radius: 12px; border: 1px solid var(--line);
  background: var(--bg-1); transition: border-color .24s, transform .24s, box-shadow .24s;
  min-width: 0; overflow: hidden; isolation: isolate;
}
.post-entry:focus-within { outline: 2px solid var(--neon-yellow); outline-offset: 2px; }
.art { position: relative; overflow: hidden; aspect-ratio: 2.27; background: var(--bg-2); }
.art img { width: 100%; height: 100%; object-fit: cover; transition: transform .55s cubic-bezier(.22,.8,.3,1); }
.art::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(110deg, transparent 32%, #fff2 48%, #fff1 52%, transparent 68%);
  transform: translateX(-100%); pointer-events: none;
}
.category {
  position: absolute; top: 14px; left: 15px; background: #070d16cc; color: var(--neon-yellow);
  border-radius: 4px; border: 1px solid #ffffff38; padding: 2px 9px;
  font: 700 12px/18px var(--jet); letter-spacing: .04em; backdrop-filter: blur(8px);
}
.entry-body { padding: 18px 21px 23px; }
.byline { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 11px; font-size: 12px; color: var(--text-2); }
.byline time { display: inline-flex; align-items: center; gap: 7px; font: 13px/20px var(--jet); }
.byline time svg { width: 14px; height: 14px; }
.byline a { position: relative; z-index: 1; color: #a8b8ce; }
.byline a:hover { color: var(--cyan); }
.byline time:has(+ a) { padding-right: 12px; position: relative; }
.byline time:has(+ a)::after { content: ""; width: 1px; height: 11px; position: absolute; right: 0; background: var(--line-strong); }
h2 { margin: 10px 0 0; font-size: 20px; line-height: 1.48; letter-spacing: -.02em; font-weight: 700; color: #f2f5fa; text-wrap: balance; }
.entry-link { color: inherit; transition: color .2s; }
.entry-link::after { content: ""; position: absolute; inset: 0; }
.excerpt { margin-top: 10px; font-size: 14px; color: var(--text-1); line-height: 1.8;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
@media (hover: hover) {
  .post-entry:hover { transform: translateY(-4px); border-color: #ffe03094; box-shadow: 0 12px 30px #0006; }
  .post-entry:hover h2 { color: var(--neon-yellow); }
  .post-entry:hover img { transform: scale(1.055); }
  .post-entry:hover .art::after { transition: transform .75s; transform: translateX(100%); }
}
@media (max-width: 1000px) {
  .pages { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
}
.pages.compact { grid-template-columns: minmax(0, 1fr); gap: 14px; }
.compact .post-entry { display: grid; grid-template-columns: 28% 1fr; }
.compact .art { height: 100%; aspect-ratio: auto; }
.compact .art img { position: absolute; }
.compact h2 { margin-top: 6px; }
.compact .excerpt { margin-top: 6px; }
@media(max-width: 650px) {
  .list-tools { gap: 10px; margin-bottom: 17px; }
  .pages { grid-template-columns: minmax(0, 1fr); }
  .entry-body { padding: 15px 17px 19px; }
  h2 { font-size: 19px; }
  .compact .art, .compact .excerpt { display: none; }
  .compact .post-entry { display: block; }
  .compact h2 { font-size: 17px; }
}
</style>
