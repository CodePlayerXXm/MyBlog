<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useData, useRoute, withBase } from "vitepress";
import { onClickOutside, onKeyStroke, useMediaQuery, useScroll } from "@vueuse/core";
import VPNavBarSearch from "vitepress/dist/client/theme-default/components/VPNavBarSearch.vue";
import VPSocialLink from "vitepress/dist/client/theme-default/components/VPSocialLink.vue";
import Icon from "./Icon.vue";

const { theme, frontmatter } = useData();
const route = useRoute();
const links = computed(() => theme.value.nav as {text: string, link: string}[]);
const github = computed(() => theme.value.socialLinks?.find((s: {icon:string}) => s.icon === "github")?.link);
const open = ref(false);
const dropdown = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const desktop = useMediaQuery("(min-width: 768px)");
const { y } = useScroll(typeof window === "undefined" ? null : window);
const progress = computed(() => {
  if (!y.value) return 0;
  return Math.min(1, y.value / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
});
function close() { open.value = false; }
watch([() => route.path, desktop], close);
onClickOutside(dropdown, close);
onKeyStroke("Escape", () => {
  if (open.value) {
    close();
    trigger.value?.focus();
  }
});
function onFocusOut(event: FocusEvent) {
  if (!dropdown.value?.contains(event.relatedTarget as Node)) close();
}
</script>

<template>
  <header class="topbar">
    <div class="frame topbar-inner">
      <a class="brand" :href="withBase('/')" aria-label="Ethan 首页" @click="close">
        <img :src="withBase('/mark.svg')" width="37" height="32" alt="" />
        <span>Ethan</span>
      </a>
      <nav class="links" aria-label="主导航">
        <a v-for="item in links" :key="item.link" :href="withBase(item.link)"
          :aria-current="route.path === withBase(item.link) ? 'page' : undefined">{{ item.text }}</a>
      </nav>
      <VPNavBarSearch />
      <div class="socials">
        <VPSocialLink v-if="github" :link="github" icon="github" aria-label="GitHub" title="GitHub" />
        <a :href="withBase('/rss.xml')" target="_blank" rel="noopener" aria-label="RSS 订阅" title="RSS 订阅">
          <Icon name="rss" />
        </a>
      </div>
      <div ref="dropdown" class="dropdown" @focusout="onFocusOut">
        <button type="button" ref="trigger" :aria-label="open ? '关闭导航' : '展开导航'"
          aria-controls="mobile-nav" :aria-expanded="open" @click="open = !open">
          <Icon :name="open ? 'close' : 'menu'" />
        </button>
        <nav v-show="open" id="mobile-nav" aria-label="移动导航" @click="close">
          <a v-for="item in links" :key="item.link" :href="withBase(item.link)"
            :aria-current="route.path === withBase(item.link) ? 'page' : undefined">
            <Icon :name="item.link === '/' ? 'home' : item.link === '/tags' ? 'tags' : 'archive'" />
            {{ item.text }}
          </a>
          <a :href="github" target="_blank" rel="noopener noreferrer"><span class="vpi-social-github" />GitHub</a>
          <a :href="withBase('/rss.xml')" target="_blank" rel="noopener"><Icon name="rss" />RSS 订阅</a>
        </nav>
      </div>
    </div>
    <div v-if="frontmatter.layout === 'doc'" class="reading-progress" :style="{ transform: 'scaleX(' + progress + ')' }" />
  </header>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(7, 11, 18, .95);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(18px);
}
.topbar-inner, .brand, .links, .socials, .socials a, .dropdown button, #mobile-nav a {
  display: flex;
  align-items: center;
}
.topbar-inner { height: var(--vp-nav-height); white-space: nowrap; }
.brand { gap: 10px; color: white; }
.brand span {
  font: 950 26px/1 Arial, sans-serif;
  letter-spacing: -1.1px;
  transform: skewX(-10deg) scaleX(1.1);
  transform-origin: left;
}
.links { gap: 38px; margin-left: clamp(56px, 6vw, 98px); height: 100%; }
.links a {
  position: relative;
  display: grid;
  place-items: center;
  height: 100%;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-1);
  padding: 0 4px;
}
.links a[aria-current]::after {
  content: ""; position: absolute; bottom: -1px;
  width: 100%; height: 3px; transform: skew(-24deg);
  background: var(--neon-yellow); box-shadow: 0 0 16px #ffe03060;
}
.topbar a[aria-current], .topbar a:hover, .dropdown button:hover { color: var(--neon-yellow); }
.VPNavBarSearch { flex: none; padding: 0; margin-left: auto; }
.VPNavBarSearch :deep(.DocSearch-Button) {
  background: #121822; height: 36px; width: 210px; padding: 0 9px 0 13px;
  border: 1px solid #2c3441; border-radius: 6px; justify-content: space-between;
}
.VPNavBarSearch :deep(.DocSearch-Button:hover) { border-color: var(--neon-yellow); }
.VPNavBarSearch :deep(.DocSearch-Button-Key) { margin-top: 0; border-color: var(--line-strong); }
.socials { margin-left: 24px; padding-left: 22px; border-left: 1px solid var(--line-strong); gap: 22px; }
.socials a { color: #d8dfe8; height: 21px; width: 21px; }
.vpi-social-github { width: 21px; height: 21px; }
.dropdown { display: none; }
.reading-progress {
  height: 2px; position: absolute; inset: auto 0 -1px; transform-origin: left;
  background: linear-gradient(90deg, var(--neon-yellow) 30%, var(--cyan));
}
@media (min-width: 768px) and (max-width: 930px) {
  .links { gap: 20px; margin-left: 42px; }
  .socials { gap: 14px; margin-left: 15px; padding-left: 14px; }
  .VPNavBarSearch :deep(.DocSearch-Button) { width: 170px; }
}
@media(max-width: 767px) {
  .links, .socials { display: none; }
  .brand span { font-size: 22px; }
  .brand img { width: 30px; }
  .dropdown { display: block; }
  .dropdown button { height: 44px; width: 40px; justify-content: center; margin-right: -8px; }
  .VPNavBarSearch :deep(.DocSearch-Button) { width: 44px; height: 44px; background: none; border: 0; }
  .VPNavBarSearch :deep(.DocSearch-Search-Icon) { width: 19px; height: 19px; }
  #mobile-nav {
    position: absolute; top: 100%; left: 0; right: 0;
    background: #0e141f; border-block: 1px solid var(--line-strong);
    max-height: calc(100dvh - var(--vp-nav-height)); overflow: auto;
    padding: 10px var(--gutter); box-shadow: 0 30px 48px #0009;
  }
  #mobile-nav a { padding: 14px 4px; gap: 16px; }
}
</style>
