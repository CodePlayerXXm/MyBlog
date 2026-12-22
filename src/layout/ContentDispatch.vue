<script setup lang="ts">
import { useData } from "vitepress";
import Home from "./Home.vue";
import Tags from "./Tags.vue";
import Archive from "./Archive.vue";
import Doc from "./Doc.vue";

defineProps<{ motion: boolean }>();
defineEmits<{ 'toggle-motion': [] }>();
const { frontmatter } = useData();
</script>

<template>
  <Home v-if="frontmatter.layout === 'home'" :motion="motion" @toggle-motion="$emit('toggle-motion')" />
  <Doc v-else-if="frontmatter.layout === 'doc'" />
  <Tags v-else-if="frontmatter.layout === 'tags'" />
  <Archive v-else-if="frontmatter.layout === 'archive'" />
  <Content v-else class="vp-doc frame" />
</template>
