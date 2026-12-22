<script setup lang="ts">
import { computed, ref } from "vue";
import { useData, withBase } from "vitepress";
import { getPages, useFilter } from "../utils";
import Icon from "../components/Icon.vue";
import NightRain from "../components/NightRain.vue";
import Wordmark from "../components/Wordmark.vue";
import PageList from "../components/PageList.vue";

defineProps<{ motion: boolean }>();
defineEmits<{ 'toggle-motion': [] }>();
const { theme } = useData();
const posts = computed(() => getPages(theme.value));
const groups = computed(() => {
  const map = new Map<string, number>();
  for (const post of posts.value) map.set(post.group, (map.get(post.group) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
});
const tags = computed(() => new Set(posts.value.flatMap(p => p.frontmatter.tags ?? [])));
const group = useFilter("group");
const expanded = ref(false);
const active = computed(() => groups.value.some(([name]) => name === group.value) ? group.value : "");
const filtered = computed(() => active.value ? posts.value.filter(p => p.group === active.value) : posts.value);
</script>

<template>
  <main class="home">
    <section class="hero">
      <picture>
        <source media="(max-width: 900px)" :srcset="withBase('/art/night-small.webp')" />
        <img :src="withBase('/art/night.webp')" alt="" width="2172" height="724" fetchpriority="high" />
      </picture>
      <NightRain v-if="motion" />
      <div class="frame hero-inner">
        <div class="hero-copy">
          <div class="hello"><Icon name="terminal" /> Hello, world!<span aria-hidden="true"></span></div>
          <Wordmark />
          <Content class="intro" />
          <div class="stats">
            <a :href="withBase('/archive')"><Icon name="note" /><b>{{ posts.length }}</b> 篇笔记</a>
            <a href="#notes"><Icon name="folder" /><b>{{ groups.length }}</b> 个分类</a>
            <a :href="withBase('/tags')"><Icon name="tags" /><b>{{ tags.size }}</b> 个标签</a>
          </div>
        </div>
        <button class="fx" :aria-pressed="motion" aria-label="视觉动效"
          :title="motion ? '关闭动效' : '开启动效'" type="button" @click="$emit('toggle-motion')">
          <Icon name="motion" /> 动效 <span>{{ motion ? "ON" : "OFF" }}</span>
        </button>
      </div>
    </section>
    <section id="notes" class="frame" aria-label="笔记列表">
      <PageList :pages="filtered">
        <div class="category-picker">
          <nav id="categories" class="filters" :class="{ expanded }" aria-label="按分类筛选">
            <button type="button" :aria-pressed="!active" @click="group = ''">全部 <small>{{ posts.length }}</small></button>
            <button v-for="[name, count] of groups" :key="name" type="button" :aria-pressed="active === name"
              @click="group = name">{{ name }} <small>{{ count }}</small></button>
          </nav>
          <button class="expand" type="button" :aria-label="expanded ? '收起分类' : '展开分类'"
            :aria-expanded="expanded" aria-controls="categories" @click="expanded = !expanded">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M4 7l5 5 5-5" stroke="currentColor" stroke-width="1.6" />
            </svg>
          </button>
        </div>
      </PageList>
    </section>
  </main>
</template>

<style scoped>
.hero {
  isolation: isolate; position: relative; overflow: hidden;
  background: #050c14; border-bottom: 1px solid #233044;
}
picture, picture::after, picture img { position: absolute; inset: 0; width: 100%; height: 100%; }
picture { z-index: -1; max-width: 2200px; margin: auto; }
picture img { object-fit: cover; object-position: 65% 0%; }
picture::after {
  content: "";
  background: linear-gradient(90deg, #050a12ad, #050b1499 30%, transparent 63%),
    linear-gradient(0deg, #080d16bf, transparent 24%);
}
.hero-inner { position: relative; display: flex; align-items: center; height: clamp(350px, 28vw, 490px); }
.hello, .stats, .stats a, .fx { display: flex; align-items: center; }
.hello {
  gap: 9px; font: 600 15px/1 var(--jet); color: var(--neon-yellow); letter-spacing: .03em;
}
.hello :deep(svg) { stroke-width: 2.5; }
.hello span { width: 7px; height: 15px; margin-left: -5px; background: currentColor; animation: blink 1.25s steps(2, start) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.intro { font-size: clamp(16px, 1.35vw, 20px); color: #d4dee9; letter-spacing: .06em; }
.stats { margin-top: 34px; gap: 0; }
.stats a { gap: 7px; line-height: 1; font-size: 14px; color: #bbc6d6; }
.stats a + a { margin-left: 22px; padding-left: 22px; border-left: 1px solid #445062; }
.stats a:hover, .stats a:hover b { color: var(--neon-yellow); }
.stats b { font: 700 19px/1 var(--jet); color: #fff; }
.stats svg { width: 17px; height: 17px; color: var(--neon-yellow); }
.fx {
  position: absolute; bottom: 21px; right: 0; gap: 6px; padding: 4px 10px;
  border: 1px solid #ffffff40; border-radius: 5px; color: #e0e6eb; background: #080e18bd;
  font-size: 12px; backdrop-filter: blur(8px);
}
.fx svg { width: 16px; }
.fx span { font: 700 12px var(--jet); }
.fx[aria-pressed=true] :is(svg, span), .fx:hover { color: var(--neon-yellow); }
#notes { padding-top: 32px; scroll-margin-top: var(--vp-nav-height); }
.category-picker { display: flex; min-width: 0; }
.expand { display: none; }
@media(max-width: 1240px) {
  .category-picker { flex: 1; }
  .filters:not(.expanded) {
    flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding: 4px 22px 4px 4px; margin: -4px;
    mask-image: linear-gradient(to left, transparent, black 22px);
  }
  .expand { display: grid; place-items: center; margin-left: auto; flex: none; width: 30px; height: 36px; color: var(--text-1); }
  .expand[aria-expanded=true] { transform: rotate(180deg); color: var(--neon-yellow); }
}
@media (min-width: 2200px) {
  picture { mask-image: linear-gradient(90deg, transparent, black 15% 85%, transparent); }
}
@media (max-width: 950px) {
  .hero-inner { height: 318px; }
  picture::after { background: linear-gradient(90deg, #050a12db, #050a12bf 49%, transparent 66%); }
  .stats a + a { padding-left: 14px; margin-left: 14px; }
  .stats { margin-top: 26px; }
}
@media (max-width: 767px) {
  .hero-inner { height: 380px; align-items: end; padding-bottom: 26px; }
  picture img { object-position: 74% top; height: 86%; mask-image: linear-gradient(#000 62%, transparent); }
  picture::after {
    background: linear-gradient(0deg, #080d16 0%, #080d16f0 20%, #050b14b0 42%, transparent 72%),
      linear-gradient(90deg, #050b1466, transparent);
  }
  .fx { bottom: auto; top: 14px; left: 0; right: auto; }
  .intro { font-size: 15px; letter-spacing: .02em; }
  .hello { font-size: 13px; }
  .stats { margin-top: 20px; }
  .stats a { font-size: 12px; gap: 4px; }
  .stats a + a { padding-left: 10px; margin-left: 10px; }
  .stats b { font-size: 15px; }
  .stats svg { width: 15px; }
  #notes { padding-top: 20px; }
}
</style>
