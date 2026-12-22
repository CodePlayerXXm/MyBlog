<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useDocumentVisibility, useElementVisibility, useEventListener } from "@vueuse/core";

const canvas = ref<HTMLCanvasElement>();
const visible = useElementVisibility(canvas);
const tab = useDocumentVisibility();
let wind = 0;

useEventListener("pointermove", event => {
  if (event.pointerType === "mouse") wind = event.clientX / window.innerWidth - .5;
}, { passive: true });

// 仅在首屏可见时绘制。雨滴和近处的光尘使用不同的速度、亮度和风偏。
watchEffect(cleanup => {
  const el = canvas.value;
  if (!el || !visible.value || tab.value !== "visible") return;
  const ctx = el.getContext("2d");
  if (!ctx) return;
  let width = 0, height = 0, frame = 0, last = 0, drift = 0;
  const drops = Array.from({ length: 240 }, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random(),
  }));
  const resize = new ResizeObserver(() => {
    width = el.clientWidth;
    height = el.clientHeight;
    const scale = Math.min(window.devicePixelRatio, 1.5);
    el.width = Math.round(width * scale);
    el.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  });
  resize.observe(el);

  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (now - last < 1000 / 36 || !width || !height || !ctx) return;
    const dt = Math.min(now - last, 65) / 1000;
    last = now;
    drift += (wind - drift) * dt * 3;
    ctx.clearRect(0, 0, width, height);
    const count = Math.min(drops.length, Math.ceil(width / 6));
    for (let i = 0; i < count; i++) {
      const p = drops[i];
      const dust = i % 7 === 0;
      const dy = dust ? -12 - p.depth * 20 : 270 + p.depth * 430;
      const dx = dust ? 12 + drift * 100 : dy * (-.12 + drift * .14);
      p.x = (p.x + dx * dt / width + 1) % 1;
      p.y = (p.y + dy * dt / (height + 24) + 1) % 1;
      const x = p.x * width, y = p.y * (height + 24) - 12;
      if (dust) {
        ctx.fillStyle = i % 2 ? "#fddd46" : "#66faff";
        ctx.globalAlpha = (.42 + Math.sin(now / 530 + i) * .32) * p.depth;
        ctx.fillRect(x, y, 1 + 2 * p.depth, 1 + p.depth);
      } else {
        ctx.strokeStyle = "#a0eaff";
        ctx.lineWidth = .5 + p.depth * .5;
        ctx.globalAlpha = .07 + .24 * p.depth;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx * .022, y + dy * .022);
        ctx.stroke();
      }
    }
  }
  frame = requestAnimationFrame(render);
  cleanup(() => {
    cancelAnimationFrame(frame);
    resize.disconnect();
  });
}, { flush: "post" });
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" />
</template>

<style scoped>
canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
