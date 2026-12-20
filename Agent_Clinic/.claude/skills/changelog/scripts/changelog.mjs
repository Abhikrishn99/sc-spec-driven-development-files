#!/usr/bin/env node
// Generate / update CHANGELOG.md from the git history of the Agent_Clinic/
// subtree. Non-destructive: existing bullets are preserved; only new
// (date, subject) pairs are added.
//
// Behavior is documented in SKILL.md next to this file.

import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const CHANGELOG = resolve(process.cwd(), "CHANGELOG.md");
const SCOPE = "Agent_Clinic/"; // this file lives inside the scope; git still resolves from the repo root

function git(args) {
  return execSync(`git ${args}`, {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024
  }).trim();
}

function parseExisting(text) {
  const sections = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const dateMatch = line.match(/^##\s+(\d{4}-\d{2}-\d{2})\b/);
    if (dateMatch) {
      current = { date: dateMatch[1], bullets: [] };
      sections.push(current);
      continue;
    }
    const bulletMatch = line.match(/^-\s+(.+?)\s*$/);
    if (bulletMatch && current) {
      current.bullets.push({ subject: bulletMatch[1] });
    }
  }
  return sections;
}

function fetchCommits() {
  // Pathspec is relative to cwd; the skill is invoked from Agent_Clinic/, so
  // `.` scopes git log to that subtree (commits that only changed sibling
  // lesson folders are excluded).
  const raw = git(`log --pretty=format:"%cI%x09%s" -- .`);
  if (!raw) return [];
  return raw
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const tab = line.indexOf("\t");
      return { date: line.slice(0, 10), subject: line.slice(tab + 1) };
    });
}

function render(sections) {
  const parts = ["# Changelog", ""];
  for (const sec of sections) {
    parts.push(`## ${sec.date}`, "");
    for (const b of sec.bullets) parts.push(`- ${b.subject}`);
    parts.push("");
  }
  return parts.join("\n");
}

function main() {
  const existingText = existsSync(CHANGELOG)
    ? readFileSync(CHANGELOG, "utf8")
    : null;
  const sections = existingText ? parseExisting(existingText) : [];
  const existingByDate = new Map(sections.map((s) => [s.date, s]));

  const commits = fetchCommits();
  if (commits.length === 0 && sections.length === 0) {
    writeFileSync(CHANGELOG, "# Changelog\n\n");
    console.log("[changelog] wrote empty CHANGELOG.md (no commits found)");
    return;
  }

  // git log returns newest-first; group preserving that order inside each date.
  const commitsByDate = new Map();
  for (const c of commits) {
    if (!commitsByDate.has(c.date)) commitsByDate.set(c.date, []);
    commitsByDate.get(c.date).push(c.subject);
  }

  let added = 0;
  for (const [date, subjects] of commitsByDate) {
    const existing = existingByDate.get(date);
    if (existing) {
      const seen = new Set(existing.bullets.map((b) => b.subject));
      const fresh = subjects.filter((s) => !seen.has(s));
      if (fresh.length === 0) continue;
      existing.bullets = [
        ...fresh.map((subject) => ({ subject })),
        ...existing.bullets
      ];
      added += fresh.length;
    } else {
      const section = {
        date,
        bullets: subjects.map((subject) => ({ subject }))
      };
      // Insert in descending order by date.
      const idx = sections.findIndex((s) => s.date < date);
      if (idx === -1) sections.push(section);
      else sections.splice(idx, 0, section);
      existingByDate.set(date, section);
      added += subjects.length;
    }
  }

  if (added === 0) {
    console.log("[changelog] already up to date — nothing to add");
    return;
  }

  writeFileSync(CHANGELOG, render(sections));
  console.log(`[changelog] added ${added} commit(s)`);
}

main();
