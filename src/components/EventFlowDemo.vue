<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{ mode: "bubble" | "capture" | "delegate" }>();
const events = ref<string[]>([]);

function record(event: MouseEvent, capture = false) {
  if (capture && props.mode !== "capture") return;
  const el = event.currentTarget as HTMLElement;
  const name = el.dataset.level + (capture ? "T" : "");
  events.value.push(name);
  console.log(name);
}
function delegate(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (target.tagName === "BUTTON") {
    events.value = [target.innerText];
    console.log(target.innerText);
  }
}
</script>

<template>
  <div class="demo" @click.capture="events = []">
    <div v-if="mode === 'delegate'" class="options" @click="delegate">
      <button v-for="n in 3" :key="n" type="button">{{ n }}</button>
    </div>
    <div v-else class="parent" data-level="parent" @click.capture="record($event, true)" @click="record($event)">
      parent
      <div class="child" data-level="child" @click.capture="record($event, true)" @click="record($event)">
        child
        <button type="button" data-level="grandchild" @click.capture="record($event, true)" @click="record($event)">
          grandchild
        </button>
      </div>
    </div>
    <output aria-live="polite">{{ events.join(" → ") || (mode === "delegate" ? "点击任意数字" : "点击色块查看事件顺序") }}</output>
  </div>
</template>

<style scoped>
.demo { background: var(--bg-1); border-radius: 10px; padding: 20px; text-align: center; font: 14px/1.6 var(--jet); }
.parent, .child, button { cursor: pointer; border-radius: 6px; }
.parent, .child { margin-inline: auto; padding: 6px 18px 18px; color: white; }
.parent { width: min(100%, 250px); background: #2055b3; }
.child { background: #b42648; }
button { padding: 10px; background: var(--neon-yellow); color: #0a0e14; }
.options { display: flex; justify-content: center; gap: 8px; }
.options button { min-width: 48px; }
output { display: block; margin-top: 16px; color: var(--cyan); }
</style>
