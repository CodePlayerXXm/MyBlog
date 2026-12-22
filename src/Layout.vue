<script setup lang="ts">
import { useData } from "vitepress";
import { computed, onMounted, ref, watch } from "vue";
import { useMounted, usePreferredReducedMotion } from "@vueuse/core";
import ContentDispatch from "./layout/ContentDispatch.vue";
import NotFound from "./NotFound.vue";
import NavBar from "./components/NavBar.vue";
import Icon from "./components/Icon.vue";

const { page, frontmatter } = useData();
const reduced = usePreferredReducedMotion();
const mounted = useMounted();
const preference = ref<boolean>();
// 静态 HTML 不知道读者的系统偏好。挂载后再启用动效，避免闪烁和水合差异。
const motion = computed(() => mounted.value && (preference.value ?? reduced.value !== "reduce"));
onMounted(() => {
  try {
    const saved = localStorage.getItem("ethan-motion");
    if (saved !== null) preference.value = saved === "on";
  } catch { /* 隐私模式仍支持本次切换 */ }
});
watch(reduced, () => {
  preference.value = undefined;
  try { localStorage.removeItem("ethan-motion"); } catch { /* 隐私模式 */ }
});
function toggleMotion() {
  preference.value = !motion.value;
  try {
    localStorage.setItem("ethan-motion", motion.value ? "on" : "off");
  } catch { /* 持久化不可用 */ }
}
function toTop() {
  window.scrollTo({ top: 0, behavior: motion.value ? "smooth" : "instant" });
}
</script>

<template>
  <div v-if="frontmatter.layout !== false" class="site" :class="{ 'motion-off': !motion, 'motion-on': preference }">
    <a class="skip" href="#main-content">跳到正文</a>
    <NavBar />
    <div id="main-content" tabindex="-1">
      <NotFound v-if="page.isNotFound" />
      <ContentDispatch v-else :motion="motion" @toggle-motion="toggleMotion" />
    </div>
    <footer class="site-footer frame">
      <span>© {{ new Date().getFullYear() }} Ethan's Note</span>
      <button type="button" @click="toTop">回到顶部 <Icon name="up" /></button>
    </footer>
  </div>
</template>
