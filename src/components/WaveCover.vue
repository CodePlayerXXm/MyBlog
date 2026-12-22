<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ path: string }>();
// 用路径作种子，同一篇旧笔记在筛选或重新排序后仍有相同的曲线和色彩。
const artwork = computed(() => {
  const seed = Array.from(props.path).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
  const hue = seed % 360;
  const twist = (seed >>> 8) % 140;
  const offset = (seed >>> 16) % 220;
  return {
    "--hue": hue,
    "--twist": twist + "deg",
    "--offset": offset - 110 + "px",
  };
});
</script>

<template>
  <div class="wave" :style="artwork" aria-hidden="true"></div>
</template>

<style scoped>
.wave {
  position: absolute; inset: 0; overflow: hidden;
  background: radial-gradient(ellipse at 50% 120%, hsl(var(--hue) 88% 22%), transparent 72%),
    radial-gradient(ellipse at 80% 0%, hsl(calc(var(--hue) + 65) 86% 16%), transparent 70%), #050814;
}
.wave::before, .wave::after {
  content: ""; position: absolute; inset: -70% -40%;
  background: linear-gradient(45deg, hsl(var(--hue) 99% 54%) 30%, white 50%, hsl(calc(var(--hue) + 60) 97% 56%) 66%);
  mask: url(/art/orbit.svg) no-repeat center / 100% 100%;
  transform: translateX(var(--offset)) rotate(var(--twist)) scaleY(.6);
}
.wave::after { transform: translateX(calc(-1 * var(--offset))) rotate(calc(135deg - var(--twist))) scale(.78); opacity: .55; }
</style>
