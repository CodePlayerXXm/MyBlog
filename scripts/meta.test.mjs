import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import test from "node:test";
import { deriveMeta, filePathFromUrl } from "../src/utils/meta.ts";

test("有无 .html 后缀都能找到源文件，包括带点文件名和中文", () => {
  assert.equal(filePathFromUrl("/TypeScript/d.ts"), "content/TypeScript/d.ts.md");
  assert.equal(filePathFromUrl("/CSS/Grid.html"), "content/CSS/Grid.md");
  assert.equal(filePathFromUrl("/AI/%E7%AC%94%E8%AE%B0"), "content/AI/笔记.md");
  assert.equal(filePathFromUrl("/AI/"), "content/AI/index.md");
});

const url = "/TypeScript/Generic";
test("省略日期时优先用 Git 首次提交时间，否则用文件时间", () => {
  const file = filePathFromUrl(url);
  let first;
  try {
    first = execFileSync("git", ["log", "--format=%aI", "--diff-filter=A", "--", file],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split("\n").at(-1);
  } catch { /* 支持没有 .git 的源码包 */ }
  const expected = first ? Date.parse(first) : statSync(file).mtimeMs;
  for (const frontmatter of [{}, { date: null }, { date: "invalid" }]) {
    const meta = deriveMeta({ url, frontmatter });
    assert.equal(meta.date, expected);
    assert.equal(meta.update, expected);
  }
});

test("显式日期优先且允许 Unix 纪元，错误的更新时间回退到发布日期", () => {
  const date = "1970-01-01T00:00:00Z";
  const meta = deriveMeta({ url, frontmatter: { date, update: "invalid" } });
  assert.equal(meta.date, 0);
  assert.equal(meta.update, 0);
  const update = "2024-05-04T13:00:00+08:00";
  assert.equal(deriveMeta({ url, frontmatter: { date, update } }).update, Date.parse(update));
});
