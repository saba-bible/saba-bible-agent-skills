---
name: saba-bible-setup
description: Set up a local Saba library. Use when the user asks what Saba resources are available or installed, how to stock the library for a study, or to download resources by catalog id or personal IPFS or IPNS address.
---

# Saba Bible Setup

## The grounding rule

Use only Saba MCP output and files already in the user's repository. No web search or fetch, other MCP servers, or answers from memory. Cite catalog and download facts by returned resource id (`[en_ult]`); cite repo facts by path. For any interpretive claim, cite the source id and reference or repo path. Report missing resources and unknown details as gaps; name the catalog id when known.

## 1. List the library

Check that Saba exposes `list_resources` with `kind`, `install`, and `download_ipns` with `path`. If absent, follow Prerequisite.

Call `list_resources({kind})` when the user asks for one shelf; otherwise call `list_resources({})`. Valid kinds: `Bible`, `Helps`, `Lexicon`, `Grammar`, `Book`, `Stories`, `Plan`, `Search`. The response groups rows by kind. Report the returned id, title, kind, installed status and size if known; show version and date when available. Distinguish open rows (`open: true`) from installed personal rows. A personal resource may be absent until its ZIP is downloaded; the list is not a remote personal catalog. If the user only asked to list, stop here.

## 2. Choose the set

- **Explicit ids or addresses:** Skip the quiz. Resolve ids against the catalog and keep already installed ids in the report without re-downloading. If a requested personal resource is not installed and has no supplied address, ask for one existing IPFS or IPNS address: a ZIP path, a direct ZIP CID, or an address supported by the server's resource metadata. Report unknown ids without guessing.
- **No selection:** Ask a short quiz: Which reading Bible(s)? Hebrew, Greek, or neither? Which verse helps, lexica, Books, or reading plans? Topic search or exact-word search only? Ask only for answers not already supplied. Map the answers to the returned ids, and show that proposed set for confirmation before installing. Examples: `en_ult`/`en_ust` for reading, `hbo_uhb`/`el-x-koine_ugnt` for originals, `en_tn`/`en_mhc` for helps, `en_uhl`/`en_ugl` for lexica, `plan/mcheyne` for a plan. Resolve other choices from the live rows by id or title.
- **Search:** Keep explicitly selected indexes. For requested topic search, add `search-en-ult` for the shared encoder (about 220 MB) even for a Book-only study. Add only available indexes for the resources selected for topic search. Use a Search row's `resource` if it is present and matches the selection. Otherwise confirm the pairing from the catalog title or these known pairs, checking that the index is listed:
  - `en_ult` → `search-en-ult`
  - `book/wcf`, `book/wlc`, `book/wsc` → `search-en-wcf`, `search-en-wlc`, `search-en-wsc`, respectively
  - `book/schaff-nicea`, `book/schaff-chalcedon`, `book/schaff-heidelberg` → `search-en-schaff-nicea`, `search-en-schaff-chalcedon`, `search-en-schaff-heidelberg`, respectively
  - `book/bfm2000` → `search-en-bfm2000`

  Do not guess if the index cannot be identified; report the gap. A selected Book without a usable index can be searched with `search_books` or `grep_book`. For exact Bible wording only, do not add `search-en-ult` or any other index unless explicitly requested.

## 3. Download and verify

1. Call `install({ids})` with only the distinct selected ids that are not installed and whose rows show `open: true`. Skip the call if the set is empty; never omit `ids` or pass `all`.
2. For each supplied personal resource address, call `download_ipns({path})` with that single address, regardless of its form. Saba handles native IPFS and gateway fallback internally. Do not fetch it yourself, supply a second address for fallback, or ask for hosting credentials. If a downloaded personal id was selected for topic search, recheck its returned id/title against the Search shelf and install only a matching open index if needed.
3. Call `list_resources` again and report what is installed, what was already present, and what failed or still needs a personal address. Cite returned ids. Use the resulting local resources for later study.

## Prerequisite: the Saba MCP server

If Saba is missing or is already registered but lacks a required tool or argument, install or update `saba-bible-mcp`:

```bash
npm i -g saba-bible-mcp@latest
```

If it is not registered, use your client's command:

- Claude Code: `claude mcp add saba -- saba-bible-mcp`
- Codex: `codex mcp add saba -- saba-bible-mcp`

In Cursor only, add this JSON in Settings > MCP or `.cursor/mcp.json`:

```json
{ "mcpServers": { "saba": { "command": "saba-bible-mcp" } } }
```

Pause the workflow and reload MCP or restart the client so it spawns the updated server. Recheck the required tools and arguments before resuming. If they are still missing or the client needs the user to finish setup, explain the next action and stop.
