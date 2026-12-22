import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import { useRouter, withBase } from "vitepress";
import { computed, onMounted, onUnmounted, ref } from "vue";
import type { Page, ThemeConfig } from "../types";
import { data as contents } from "./content.data";

dayjs.extend(utc);

function normalize(path: string) {
  return decodeURI(path).replace(/[?#].*$/, "").replace(/(index)?\.html$/, "");
}
const pageMap = new Map<string, Page>();
for (const post of contents) pageMap.set(normalize(post.url), post);

export function getPage(path: string) {
  return pageMap.get(normalize(path));
}

export function getPages(theme: ThemeConfig) {
  const key = theme.sortBy ?? "date";
  return [...pageMap.values()].sort((a, b) => b[key] - a[key]);
}

// 固定在东八区显示，避免构建机和读者时区不同导致日期跳动。
export function formatDate(time: number, pattern = "YYYY-MM-DD") {
  return dayjs(time).utcOffset(8).format(pattern);
}

export function tagsUrl(tag: string) {
  return withBase("/tags?tag=" + encodeURIComponent(tag));
}

// 保留筛选条件和滚动位置。VitePress 的同页链接不会重新挂载组件。
export function useFilter(key: "group" | "tag") {
  const router = useRouter();
  const selected = ref("");
  const sync = () => {
    selected.value = new URLSearchParams(location.search).get(key) ?? "";
  };
  onMounted(() => {
    sync();
    router.onAfterRouteChange = sync;
  });
  onUnmounted(() => {
    if (router.onAfterRouteChange === sync) router.onAfterRouteChange = undefined;
  });
  return computed({
    get: () => selected.value,
    set(value: string) {
      const url = new URL(location.href);
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
      history.replaceState(history.state, "", url);
      selected.value = value;
    },
  });
}

export function formatDesc(desc: string) {
  const text = desc.replace(/<\/?[^>]*>/g, "").trim();
  return text.length > 150 ? text.slice(0, 150) + "…" : text;
}
