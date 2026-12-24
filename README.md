# Saba Bible Agent Skills

Agent skills for grounded Bible study on [Saba](https://app.saba.bible) resources.

Set up a local library, then study Scripture with Bible texts, notes, lexica, and Books from the Saba MCP server. Study skills cite what they read. No web search. No answers from the model's memory. If a Saba resource does not cover something, the skill says so instead of filling the gap.

Works with **Cursor** (primary), **Claude Code**, **Codex**, and any agent that reads `SKILL.md` files.

## Prerequisite: the Saba MCP server

The skills use the `saba` MCP server. Install or update [saba-bible-mcp](https://www.npmjs.com/package/saba-bible-mcp) before using them:

```bash
npm install -g saba-bible-mcp@latest
```

Register the server with your client. The client starts `saba-bible-mcp` over stdio.

- Claude Code: `claude mcp add saba -- saba-bible-mcp`
- Codex: `codex mcp add saba -- saba-bible-mcp`

In Cursor only, add this JSON in Settings > MCP or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "saba": {
      "command": "saba-bible-mcp"
    }
  }
}
```

After installing, updating, or registering the server, reload MCP or restart the client. If a skill still cannot see a required tool or argument, it stops until the updated tools are available. If you installed skills by copying them or with `skills.sh`, refresh those files to pick up changed skills and the two new ones. The new workflows require the companion personal-library MCP changes; an older server cannot provide them.

Open content is downloaded on first use: the skills call `install` for the resources they need. The ULT search index includes the shared encoder and is about 220 MB. For your own resources, give the setup skill one existing IPFS or IPNS address per resource: a ZIP path, a direct ZIP CID, or an address supported by the server's resource metadata. All use `download_ipns({path})`, which handles transport and saves the resource to the local MCP cache. `list_resources` shows open catalog rows alongside installed personal resources, optionally filtered by kind.

## Installation

Two routes. **[skills.sh](https://skills.sh/saba-bible/saba-bible-agent-skills)** copies editable skill files into your project or home directory, for any agent. **The Claude Code plugin** installs the set as a managed bundle. Pick one; installing both gives you every skill twice.

### Cursor

```bash
npx skills@latest add saba-bible/saba-bible-agent-skills -a cursor
```

Project install lands in `.agents/skills/` (Cursor reads it). Add `-g` for `~/.cursor/skills/`, available in every project.

### Codex, and other agents

```bash
npx skills@latest add saba-bible/saba-bible-agent-skills
```

The installer asks which skills to take and which agents to install them on. Pass `-a codex`, `-a claude-code`, or `-a '*'` to skip the prompt.

### Claude Code

Either the same installer with `-a claude-code`, or the plugin:

```
/plugin marketplace add saba-bible/saba-bible-agent-skills
/plugin install saba-bible-skills@saba-bible
```

### Manual

Copy a folder from `skills/` into your agent's skill directory (`.cursor/skills/`, `.claude/skills/`, `.codex/skills/`, or `.agents/skills/`). Each folder is self-contained.

## Skills

All skills are **model-invoked**: the agent reaches for them on its own when a question fits, and you can also name them directly.

- **[saba-bible-setup](./skills/saba-bible-setup/SKILL.md)**: Browse the catalog and stock a local study library with selected open resources, relevant Search indexes, and personal ZIPs from supplied addresses.
- **[saba-bible-search](./skills/saba-bible-search/SKILL.md)**: Find verses on a topic, an exact or half-remembered phrase, or cross-references to a passage. Reads each reported verse in context, including in the reader's chosen Bible when installed.
- **[saba-bible-word-study](./skills/saba-bible-word-study/SKILL.md)**: Show a card for each matching lemma, with tags, corpus-specific lexicon excerpts, ULT translation counts, and paged occurrences.
- **[saba-bible-exegesis](./skills/saba-bible-exegesis/SKILL.md)**: Read a passage in context with installed critical texts or open originals, verse notes, commentaries, cross-references, and a word study when a lemma matters.
- **[saba-bible-theology](./skills/saba-bible-theology/SKILL.md)**: Reason from Scripture, Westminster proof texts, commentaries, and relevant sections from every installed Book searched by phrase, Scripture index, or local grep.

## The grounding rule

Each skill carries the same contract:

1. **Allowed sources**: output of the Saba MCP tools, and files already in the user's repository.
2. **Not allowed**: web search or fetch, other MCP servers, and the model's own recollection of commentaries, lexicons, scholarship, or original-language meanings.
3. **Every interpretive claim is cited** to a Saba resource id and reference, entry key, or Book unit, or to a repo path (`[en_tn ROM 8:28]`, `[notes/romans.md]`). Search hits and grep snippets are leads, not citations.
4. **Gaps are reported, not filled.** Name the resource id when known. "Not covered by the installed Saba resources" is a valid answer.
5. **If a required Saba tool or argument is not available**, the skill stops to install or update, register, and reload the MCP server (see Prerequisite above). It continues only when the required tools and arguments are present, never from memory.

## What the skills can read

| Kind | Ids | Tool |
|------|-----|------|
| English Bibles | `en_ult` (literal), `en_ust` (simplified); ESV, NIV, etc. only if the user has downloaded them via `download_ipns` | `read`, `search_lexical` |
| Original texts | Installed `hbo_bhs` (Hebrew) or `grc_na28` (Greek NT); open fallbacks `hbo_uhb` and `el-x-koine_ugnt` | `read`, `search_lexical` |
| Verse notes | `en_tn` (Translation Notes), `en_tq` (Translation Questions), `en_mhc` (Matthew Henry), `en_calvin` (Calvin), `en_kd` (Keil and Delitzsch, OT) | `read_commentary` |
| Confessional proofs | `en_wcf`, `en_wlc`, `en_wsc` (Westminster Confession, Larger and Shorter Catechism, by proof text) | `read_commentary` |
| Word tags and alignments | Tagged Bible verses, including NA28/UGNT, UHB, and ULT alignment; occurrences and translation counts use `en_ult` | `read_words`, `read_occurrences` |
| Lexicon entries | Supported installed lexica, e.g. `en_ugl`, `en_uhl`, `bundled/lsj`, `bundled/bdb`, and installed personal lexica such as `bundled/bdag` | `read_lexicon` |
| Book units | Installed Books, e.g. `book/wcf`, `book/wlc`, `book/wsc`, and `book/schaff-nicea` | `read_book`; find leads with `search_books`, `lookup_book_scripture`, `search_vector`, or `grep_book` |
| Topic search | Installed Search indexes. `search-en-ult` supplies the model and ULT index; other indexes have separate catalog ids | `search_vector` |
| Reading plans | Installed plans, e.g. `plan/mcheyne` | `reading_plan`, then `read` for the verses |

Grammars and standalone Open Bible Stories can be listed but do not have a read tool. The skills do not substitute memory for them.

## Repository layout

```
skills/
  saba-bible-setup/
    SKILL.md
    agents/openai.yaml
  saba-bible-search/
    SKILL.md            the skill
    agents/openai.yaml  Codex UI metadata
  saba-bible-word-study/
    SKILL.md
    agents/openai.yaml
  saba-bible-exegesis/
    SKILL.md
    agents/openai.yaml
  saba-bible-theology/
    SKILL.md
    agents/openai.yaml
.claude-plugin/
  plugin.json           Claude Code plugin manifest (lists every skill)
  marketplace.json      lets the repo act as its own single-plugin marketplace
AGENTS.md               conventions for agents editing this repo
```

Check skill structure, registrations, and card labels with `node scripts/check-skills.mjs`. For agent workflow checks with the companion MCP, see [Skill contract checks](./scripts/skill-contract-checks.md).

Web app and MCP source: [saba-bible/saba](https://github.com/saba-bible/saba).
