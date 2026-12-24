---
name: saba-bible-theology
description: Theology from Scripture. Use when the user asks what the Bible teaches, wants a claim tested against Scripture, or wants the Westminster proof texts for a statement.
---

# Saba Bible Theology

Answer from four layers a reader can tell apart: what the texts say, what follows from them, what the confessions and commentators say, and what the resources leave open.

Check for `list_resources` with `kind`, `install`, `search_vector`, `search_lexical`, `read`, `read_commentary`, `search_books`, `lookup_book_scripture`, `grep_book`, and `read_book`. If any is missing, follow Prerequisite. For a word study also check `read_words`, `read_occurrences`, and `read_lexicon`.

## The grounding rule

**Allowed sources**

- Output of the Saba MCP tools. Search hits, phrase snippets, and Scripture-index links are leads; cite a matching unit only after `read_book`.
- Files already in the user's repository (notes, position papers, prior studies).

**Not allowed**: web search or fetch, any other MCP server, and recollection of systematic theologies, confessions, church history, denominational positions, or what theologians have said.

**What you bring**: reading comprehension and logical inference over what the sources say. Each inference is written as an inference ("A says X; B says Y; taken together...") so the reader can reject it.

**Citations**: every claim ends with a bracket: `[en_ult ROM 3:28]`, `[en_wcf ROM 3:28]`, `[en_calvin GAL 2:16]`, `[<book id> <unit>]`, `[notes/justification.md]`. A claim enters the write-up only with its bracket.

**Gaps**: when no installed resource addresses part of the question, write "Not covered by the installed Saba resources" and name a listed resource id when one might. A term such as "justification" or "covenant of grace" is used when a text, a confessional proof line, or a commentator uses it, and that use is cited.

## Workflow

### 1. Frame the question

The only text this step produces is one restated question and the sub-questions it contains (two to five), including any term that needs a source before it can be used.

A single passage whose meaning is the question belongs to `saba-bible-exegesis`.

**Done when** that question and those sub-questions are written, and no answer sentence exists yet.

### 2. Make sure the resources are installed

Call `list_resources({})` for the grouped catalog. Install only explicit missing ids whose rows show `open: true`; do not pass `all`.

- Always: `en_ult`, `en_ust`, `en_wcf`, `en_wlc`, `en_wsc`, `en_calvin`, `en_mhc`, `en_tn`.
- Old Testament key passages: `en_kd`. When the original matters, prefer installed `hbo_bhs`, then `hbo_uhb`.
- New Testament key passages: when the original matters, prefer installed `grc_na28`, then `el-x-koine_ugnt`.

Install an open original fallback only if needed. If neither source can be read, name the gap. A requested personal Bible already installed (`eng_esv`, `eng_niv2011`, ...) is read and cited by its id.

**Done when** every needed resource is installed or its install gap is recorded.

### 3. Gather Scripture

Search each sub-question on its own, with its own reads.

- `search_vector` with the question in plain words, then with two or three rephrasings and with each sub-question. Use `limit` 20. Retain verse-coordinate hits for Scripture and keep hits with a Book `locus` as leads for step 6.
- `search_lexical` with the key terms in the user's wording and in the ULT's wording (`justified`, `counted as righteous`).
- Search the **counter-case**: phrasings a reader would use to argue the other way.

On the error "Topic search model is not downloaded":

1. Tell the user `search-en-ult` is about 220 MB, downloaded once.
2. Verify it is open in the Search rows. Call `install` with `{"ids": ["search-en-ult"]}`. Wait for it to return.
3. Call `search_vector` again with the same query.

If the user declines, the index is unavailable, or installation or vector search fails, gather Scripture with `search_lexical` only and label it lexical-only. Book grep still works.

A Bible hit is a candidate until you `read` it. `read` each candidate you will use on `en_ult` with surrounding context (the paragraph, at least a few verses either side), and the central passages on `en_ust` as well. Drop a candidate that in context is about something else. The passages that survive are the **key passages** for steps 4 and 5. For claims that depend on the original, `read` the actual preferred or fallback text. Invoke `saba-bible-word-study` for a key lemma and cite its tags and lexicon entry reads when they support the reasoning. If it is unavailable in the client, use `read_words` and `read_lexicon` directly for the tag source and installed applicable lexica; use UHB or ULT alignment, not BHS, for Hebrew tags.

**Done when** each sub-question and the counter-case have a search, and every key passage has its context read.

### 4. Read the confessional proofs

For each key passage, `read_commentary` on `en_wcf`, `en_wlc`, and `en_wsc`. Each line identifies the Confession section or the Catechism question and answer that cites that verse. Cite the proof line separately from any Confession or Catechism text read as a Book.

Record a successful empty result as "no matching proof in this resource"; a missing resource or failed call is a gap, not an empty result.

**Done when** each key passage has those three calls, and each empty result is recorded.

### 5. Read the commentaries

For each key passage, `read_commentary` on `en_calvin`, `en_mhc`, `en_tn`, and `en_kd` (OT only). Record what bears on the question, close to their words, with the verse tag. Record a disagreement between them as a disagreement.

**Done when** each key passage has those calls, and each disagreement is recorded.

### 6. Search and read every installed Book

Enumerate the `installed: true` rows from `list_resources({kind:"Book"})`; do not hardcode a list of authors or auto-install Books.

1. Formulate several short literal phrases from the question, the sub-questions, the counter-case, and distinctive wording from the Scripture reads. Call `search_books({queries,limit:20})` once for the installed Books. If a key passage is a Bible reference, also call `lookup_book_scripture` with that book and chapter, and the verse when known. If `more` is true and some installed Book produced no hit, search again with `resources` set to those Book ids. A successful empty search means no matching units for those phrases or that reference, not that the Book takes no position.
2. For a Book that has a search index, also keep vector leads: if `search_vector` declares a `resource` filter and vector search is available, target the exact Book id with `search_vector({query,resource:<Book id>,limit:20})`. Reuse matching unscoped leads from step 3. Accept a hit only if it has a `locus` and `hit.bookResource ?? hit.resource` exactly matches the installed Book id. Unscoped legacy hits may have bare `resource` ids; do not guess a mapping from a bare id or a similarly named index.
3. If a Book produced no phrase or index lead, call `grep_book({resource:<Book id>,query:<distinctive wording>})` for that Book.
4. Deduplicate relevant leads by Book id and unit. For a phrase or grep lead, call `read_book({resource,unit,query})` with the returned query on an EPUB unit, or `read_book({resource,unit})` on Markdown. For a Scripture-index link, call `read_book({resource,unit})` with the link's exact unit, and follow `rangeEnd` when present. For a vector lead, use `hit.bookResource ?? hit.resource` as `resource` and its `locus` as `unit`. Use the returned text and cite `[<resource> <unit>]`. Never quote or cite a snippet or an unread index link. Report ids in `failed` and matching units that could not be read.

**Done when** every installed Book has documented phrase, index, or grep coverage (or a named gap), and each cited Book unit has a successful `read_book`.

### 7. Read the user's own notes

Search the repo for the topic's terms and for the key passages. Cite each note by path under Your notes, as the user's stated position. Scripture, the Saba witnesses, and the user stay in their own sections. When a note asserts something the gathered texts do not support, say so and cite both.

**Done when** the repo search has been run and each matching note has been read, or the search found nothing.

### 8. Reason, then write up

Fill **Reasoning** before **Short answer**. The Short answer contains only sentences that trace to a numbered inference. Names of theologians, denominational labels, and the history of a doctrine appear only when a Saba source supplies them.

Keep the sections. Mark a section empty when it is empty.

```markdown
# <Question, restated>

## Reasoning
<Numbered inferences from steps 3 to 7. Each names the texts it rests on and is marked "stated" (a text or witness says it) or "inferred" (you derived it).>

## Scriptural basis
### <Sub-question>
- <ref>: <what the text says, in context, close to the ULT> [en_ult ...]

## Counter-texts and tensions
- <ref>: <what a reader could set against the answer, from the read> [en_ult ...]
  <How the sources handle it, when they do> [en_calvin ...] [en_wlc ...]

## Confessional witness
- <ref>: <Confession section or Catechism Q&A that cites it> [en_wcf ...] [en_wlc ...] [en_wsc ...]
- (or) No matching Westminster proof lines were returned for the key passages.

## Commentators
- Calvin on <ref>: <close summary> [en_calvin ...]
- Matthew Henry on <ref>: ... [en_mhc ...]
- Keil and Delitzsch on <ref>: ... [en_kd ...]
- Translation Notes on <ref>: ... [en_tn ...]

## Book witnesses
- <Title and unit>: <relevant quote or close summary of the read> [<book id> <unit>]

## Your notes
- <path>: <the user's stated position> [notes/...]

## Short answer
<Two to four sentences, each traceable to a numbered inference. When the resources do not support a confident answer, say that.>

## Not covered
- <Part of the question no installed resource addresses. Name a listed resource id when one might.>

## Sources
<Every resource id and reference span read in this session, one per line.>
```

**Done when** Reasoning is filled before Short answer, every section is present or marked empty, every claim has its citation bracket, and every Short answer sentence traces to a numbered inference.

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
