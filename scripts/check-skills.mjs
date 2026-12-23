import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const names = readdirSync(new URL("skills/", root), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name).sort();
const readme = read("README.md");
const menu = readme.split(/^## Skills\s*$/m)[1]?.split(/^## /m)[0] ?? "";
const plugin = JSON.parse(read(".claude-plugin/plugin.json"));

function checkMcpRegistration(doc, path) {
  const setup = doc.split(/^## Prerequisite: the Saba MCP server\r?$/m)[1]?.split(/^## /m)[0] ?? "";
  assert.match(setup, /^- Codex: `codex mcp add saba -- saba-bible-mcp`\r?$/m, path);
  const cursorJson = setup.match(/^In Cursor only, [^\r\n]+\r?\n\r?\n```json\r?\n([\s\S]*?)\r?\n```/m)?.[1];
  assert(cursorJson, `${path}: missing Cursor-only MCP JSON`);
  assert.equal(JSON.parse(cursorJson).mcpServers?.saba?.command, "saba-bible-mcp", path);
}

checkMcpRegistration(readme, "README.md");
assert(names.includes("saba-bible-setup"), "Missing library setup skill");
assert.deepEqual([...plugin.skills].sort(), names.map((name) => `./skills/${name}`));
assert.deepEqual(
  [...menu.matchAll(/\]\(\.\/skills\/([^/]+)\/SKILL\.md\)/g)].map((match) => match[1]).sort(),
  names,
);
for (const name of names) {
  const skill = read(`skills/${name}/SKILL.md`);
  const metadata = read(`skills/${name}/agents/openai.yaml`);
  const frontmatter = skill.split(/^---\r?$/m)[1] ?? "";
  assert.match(frontmatter, new RegExp(`^name: ${name}\\r?$`, "m"));
  assert.match(frontmatter, /^description: [^\r\n]*Use when the user asks[^\r\n]*$/m);
  assert(!frontmatter.includes("disable-model-invocation"), name);
  assert.match(metadata, /^interface:\s*\r?\n {2}display_name: "[^"\r\n]+"\s*\r?\n {2}short_description: "[^"\r\n]+"\s*$/);
  assert(skill.trimEnd().split(/\r?\n/).length < 500, name);
  assert.doesNotMatch(skill, /\]\(\.\.\//, name);
  assert.match(skill, /^## The grounding rule\r?$/m, name);
  checkMcpRegistration(skill, name);
  assert.doesNotMatch(skill + metadata, /\u2014/, name);
}
assert.doesNotMatch(readme + read("AGENTS.md") + read("scripts/skill-contract-checks.md") + plugin.description, /\u2014/);
assert(names.includes("saba-bible-word-study"), "Missing word study skill");
const wordStudy = read("skills/saba-bible-word-study/SKILL.md");
const card = wordStudy.match(/```text\r?\n(WORD STUDY[\s\S]*?)\r?\n```/)?.[1] ?? "";
assert.deepEqual(
  card.split(/\r?\n/).filter((line) => /^[A-Za-z]/.test(line)).map((line) => line.split(/ {2,}/)[0]),
  ["WORD STUDY", "lemma", "strong", "morph", "original", "ref", "text", "gloss",
    "LEXICA", "TRANSLATION", "OCCURRENCES"],
  "Word study card labels and order",
);
console.log(`Checked ${names.length} model-invoked skills and their registrations.`);
