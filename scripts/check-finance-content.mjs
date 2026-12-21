#!/usr/bin/env node
/**
 * Audit all Finance posts for leaked AI drafting preamble, duplicated titles,
 * duplicated decks/excerpts, and leaked text in meta descriptions.
 *
 * Usage: node scripts/check-finance-content.mjs
 */
import fs from "node:fs";
import path from "node:path";

const LEAKED_PREFIX_RE =
  /^(?:I['’]ll|I['’]ve|Here['’]s|Here is|Let me|Sure(?:[,!.\s]|$)|Certainly(?:[,!.\s]|$)|Okay(?:[,!.\s]|$))/i;

function normalizeCompare(input) {
  return String(input || "")
    .trim()
    .replace(/^#{1,6}\s+/, "")
    .replace(/^[*_]{1,3}|[*_]{1,3}$/g, "")
    .replace(/,\s+and\s+/gi, " and ")
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "")
    .toLowerCase();
}

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
    }
  }
}

function auditPost(post, sourceLabel) {
  const issues = [];
  const raw = String(post.content || "").replace(/\r\n/g, "\n");
  const lines = raw.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    if (LEAKED_PREFIX_RE.test(trimmed)) {
      issues.push(`Line ${i + 1} starts with leaked drafting phrase: "${trimmed.slice(0, 80)}"`);
    }
  }

  const nonEmpty = lines.map((l) => l.trim()).filter(Boolean);
  const normTitle = normalizeCompare(post.title);
  const normExcerpt = normalizeCompare(post.excerpt);

  for (let i = 0; i < Math.min(3, nonEmpty.length); i++) {
    const cmp = normalizeCompare(nonEmpty[i].replace(/^>\s*/, ""));
    if (normTitle && cmp === normTitle) {
      issues.push(`Leading body line ${i + 1} duplicates the post title.`);
    }
    if (normExcerpt && cmp === normExcerpt) {
      issues.push(`Leading body line ${i + 1} duplicates the post deck/excerpt.`);
    }
  }

  if (post.meta_description && LEAKED_PREFIX_RE.test(String(post.meta_description).trim())) {
    issues.push(`meta_description starts with leaked drafting phrase.`);
  }
  if (post.excerpt && LEAKED_PREFIX_RE.test(String(post.excerpt).trim())) {
    issues.push(`excerpt starts with leaked drafting phrase.`);
  }

  return issues.map((msg) => `[${sourceLabel}] ${post.slug}: ${msg}`);
}

async function main() {
  loadEnvLocal();
  const failures = [];
  let checkedCount = 0;

  // 1. Check live Supabase posts when configured
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    try {
      const res = await fetch(
        `${url}/rest/v1/posts?select=slug,title,excerpt,meta_description,content,status`,
        {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
        },
      );
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) {
          for (const row of rows) {
            checkedCount++;
            failures.push(...auditPost(row, "supabase"));
          }
        }
      } else {
        console.warn(`Warning: Supabase query returned HTTP ${res.status}`);
      }
    } catch (err) {
      console.warn(`Warning: Could not reach Supabase (${err.message})`);
    }
  } else {
    console.warn("Note: NEXT_PUBLIC_SUPABASE_URL / ANON_KEY not set; skipping Supabase check.");
  }

  // 2. Check local mock data posts
  const mockPath = path.join(process.cwd(), "src/domains/finance/data/mock/data.ts");
  if (fs.existsSync(mockPath)) {
    const mockRaw = fs.readFileSync(mockPath, "utf8");
    const bodyMatch = mockRaw.match(/const longBody = `([\s\S]*?)`\.trim\(\);/);
    const altMatch = mockRaw.match(/const altBody = `([\s\S]*?)`\.trim\(\);/);
    const longBody = bodyMatch ? bodyMatch[1] : "";
    const altBody = altMatch ? altMatch[1] : "";
    const buildPostRe = /buildPost\("[^"]+",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)"[\s\S]*?(altBody|longBody)?\)/g;
    let m;
    while ((m = buildPostRe.exec(mockRaw)) !== null) {
      const [, slug, title, excerpt, bodyRef] = m;
      const content = bodyRef === "altBody" ? altBody : longBody;
      checkedCount++;
      failures.push(...auditPost({ slug, title, excerpt, meta_description: excerpt, content }, "mock"));
    }
  }

  if (failures.length > 0) {
    console.error(`Finance content check FAILED (${failures.length} issue(s) across ${checkedCount} post(s)):`);
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(`Finance content check passed (${checkedCount} post(s) checked).`);
}

main();
