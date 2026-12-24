---
name: saba-bible-search
description: Search the Bible for verses. Use when the user asks for verses on a topic, an exact or half-remembered phrase, or cross-references to a passage.
---

# Saba Bible Search

Report verses you have read. A search hit is a **candidate** until that read.

Check for `list_resources` with `kind`, `install`, `read`, `search_vector`, and `search_lexical`. If any is missing, follow Prerequisite, then start step 1.

## The grounding rule

**Allowed sources**: output of the Saba MCP tools, and files already in the user's repository.

**Not allowed**: web search or fetch, other MCP servers, and verses recited from memory.

**Citations**: every reported verse and interpretive claim cites a resource id and reference (`[en_ult PSA 23:1]`) or a repo path as appropriate. A verse enters the report only after you `read` it in this session.

**Gaps**: when these searches do not find it, say "not found by the searches run". Name the relevant resource id when known.

## Workflow

### 1. Classify the query

| The user gave... | Do this |
|---|---|
| A topic, idea, or question ("verses about hope") | `search_vector` |
| Exact words, a quote, or a half-remembered line | `search_lexical` with those words |
| A bare reference ("Romans 8:28") | `read` it. For its meaning, use `saba-bible-exegesis` |

A reference you remember is a **direct lookup**: `read` it, and if it holds, report it under Direct lookup.

Call `list_resources({kind:"Bible"})` and use the returned Bible rows to resolve a requested version by title or id, including installed personal Bibles. If no version was named, use `en_ult` as the default. For lexical search, pass the chosen Bible id as `resource`; for topic search, use vector leads and read the kept verses in the chosen Bible. Install the chosen Bible only if missing and `open: true`, using `install({ids:[resource]})`. If a requested personal Bible is not installed, name the gap and ask for its IPFS or IPNS address through the setup skill; do not silently substitute another version.

**Done when** the query has a tool and a verified Bible id, or the requested Bible gap is reported.

### 2. Search

When the row says `search_vector`, call it with the user's words and `limit` 20. It errors if the model is missing, and that error is the signal to install.

`search_vector` searches installed indexes. For this skill retain only Bible hits with verse coordinates; Book `locus` hits are not verses. `search-en-ult` supplies the shared model and ULT index; it is the only index this skill installs.

On the error "Topic search model is not downloaded":

1. Tell the user `search-en-ult` is about 220 MB, downloaded once.
2. Verify `search-en-ult` is open in `list_resources({kind:"Search"})`. Call `install` with `{"ids": ["search-en-ult"]}`. Wait for it to return.
3. Call `search_vector` again with the same query.

If the user declines, the index is unavailable, or installation or vector search fails, call `search_lexical` and label the results **lexical-only**. Report the reason.

When the row says `search_lexical`, call that and skip the install path.

**Done when** the chosen tool has returned candidates, or a declined or failed vector search has lexical-only candidates in hand.

### 3. Widen

- Rephrase a topic once or twice in the ULT's register and run `search_vector` again ("counted as righteous", "steadfast love"). Let the first candidates teach you the wording.
- Take a distinctive 2 to 4 word phrase from a strong candidate and run `search_lexical` with it.
- For cross-references, `read` the named passage first, then search its ideas and its distinctive phrases.

Merge candidates and drop duplicates.

**Done when** one rephrasing or one phrase search has been merged into the candidate list. A bare reference is already done.

### 4. Read every candidate you will report

`read` each one with a verse or two either side, using the Bible that supplied the lead for matching context. Map an ULT vector hit (`en-ult`) to the Bible id `en_ult`. When the user chose another version, also `read` the kept references in that version and quote from that read. If a verse cannot be read in the chosen version, report that gap rather than presenting wording from another Bible as its own. Drop a candidate that in context is about something else, and note why in one line. Keep a one-line reason, from the read, for each one you keep.

When another Bible is preferred in the user's notes and is installed, you may also `read` the kept verses there. Cite only the version or versions actually read for the wording you give.

Report as many as the user asked for. Otherwise keep 10 to 15.

**Done when** every kept candidate has that read and a one-line reason, every dropped candidate has a one-line reason, and the kept set is within the cap.

### 5. Check the user's own notes

Search the repo for the topic's terms. Verses the user already collected go under their own heading, cited by path, each one `read` before it is listed as Scripture.

**Done when** the repo search has been run, and each verse in those notes has been read or the search found nothing.

### 6. Report

The line under each verse says why it matched. Meaning belongs to `saba-bible-exegesis`. Doctrine belongs to `saba-bible-theology`.

Order by relevance from the reads. Group Verses by sub-theme when there are more than ten. An empty kept set says "not found by the searches run" and lists the queries.

```markdown
# <Query>

## Verses
1. **<REF>** <text> [<resource> <REF>]
   <One line: why it answers the query, from the read.>
2. ...

## From your notes
- <path>: <verses the user already collected> [notes/...]

## Direct lookup
- <REF> <text> [<resource> <REF>]

## Searched
- search_vector: "<query>", "<rephrasing>"
- search_lexical: "<phrase>" (<resource>)
- <Lexical-only, when vector search was declined or failed.>
```

**Done when** every section is present or marked empty, and every verse line carries a citation from a read in this session.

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
