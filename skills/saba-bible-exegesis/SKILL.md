---
name: saba-bible-exegesis
description: Exegesis of one Bible passage. Use when the user asks what a specific verse or chapter means, including its wording.
---

# Saba Bible Exegesis

Exegete a passage from the text out. Every observation cites the resource and reference it came from.

Check for `list_resources` with `kind`, `install`, `read`, `read_commentary`, `search_vector`, and `search_lexical`. For a word study also check `read_words`, `read_occurrences`, and `read_lexicon`; for Book witnesses check `search_books`, `lookup_book_scripture`, `grep_book`, and `read_book`. If a required tool is missing, follow Prerequisite.

## The grounding rule

**Allowed sources**

- Output of the Saba MCP tools. Search and grep results are leads, not citations.
- Files already in the user's repository (notes, outlines, prior studies).

**Not allowed**: web search or fetch, any other MCP server, and recollection of commentaries, lexicons, scholarship, or what a Hebrew or Greek word means.

**What you bring**: reading comprehension of the English and reasoning over what the sources say (sequence, contrast, repetition, who is speaking to whom). Label it as your observation of the text, cited to the verses you read.

**Citations**: every interpretive claim ends with a bracket: `[en_tn ROM 8:28]`, `[en_calvin ROM 8:28-30]`, `[en_ult ROM 8:18-39]`, `[notes/romans.md]`. A claim enters the write-up only with its bracket.

**Gaps**: when no installed resource addresses something, write "Not covered by the installed Saba resources" and name a listed resource id when one might.

## Workflow

### 1. Fix the passage

State the reference in USFM (`ROM 8:28-30`). The **context span** is the whole chapter, or the paragraph when the user gave a long passage. A long passage is exegeted in paragraph units, each with its own reads.

A topic with no reference belongs to `saba-bible-theology`.

**Done when** the reference is in USFM and the context span is named, as one chapter or a list of paragraph units.

### 2. Make sure the resources are installed

Call `list_resources({})` and use the grouped rows. Install only the required missing ids below whose rows show `open: true`.

- Always: `en_ult`, `en_ust`, `en_tn`, `en_tq`.
- Old Testament: `en_kd`, `en_mhc`, `en_calvin`. Prefer installed `hbo_bhs` for the text. If absent, use `hbo_uhb`, installing it if available.
- New Testament: `en_mhc`, `en_calvin`. Prefer installed `grc_na28` for the text. If absent, use `el-x-koine_ugnt`, installing it if available.

Pass those ids explicitly, not `all`. A requested personal Bible already installed (`eng_esv`, `eng_niv2011`, ...) is read and cited by its returned id. For a missing personal text, name the gap; neither attempt an open install nor invent a download address.

**Done when** each required resource is installed or its install gap is recorded.

### 3. Read the text

- `read` `en_ult` for the **context span**, and note where the **passage** sits in it.
- `read` `en_ust` for the passage. Where UST renders differently from ULT, record the difference.
- `read` the original chosen in step 2 for the passage. If the installed critical text has no readable span, report that gap and try the corresponding open fallback, installing it if available. Quote the successful read and cite its actual id. If neither source can be read, name both original-text gaps and omit the original quotation.

When the interpretation turns on a lemma, invoke the model-invoked `saba-bible-word-study` skill with the reference and the seed identified from the read. Include its card when useful; cite what it read for any gloss, parse, or semantic claim. If it is unavailable in the client, use `read_words` on NA28/UGNT for Greek or UHB/ULT alignment for Hebrew, and use `read_lexicon` on applicable installed lexica with the returned key. Keep tag citations separate from BHS quotations; BHS is not the tag source. Cite a note such as `en_tn`, `en_kd`, or `en_calvin` for what it says about the original. If the required evidence is absent, mark the word-level gap.

**Done when** `en_ult` (context span), `en_ust` (passage), and the original (passage) have each been read or named as not installed.

### 4. Read the notes and commentaries

Call `read_commentary` on the passage for `en_tn`, `en_tq`, `en_mhc`, `en_calvin`, and `en_kd` (OT only). Record "no notes" when a resource returns nothing. Keep each line's verse tag in the citation.

`en_tn` is the source for word-level and figure-of-speech observations. `en_tq` is the check that the synthesis covers what the passage is about.

Where Matthew Henry, Calvin, and Keil and Delitzsch disagree, report both. A summary stays close to their words and cites the tag.

When a confessional or Book witness is relevant to the passage, look up Westminster verse proofs with `read_commentary` on `en_wcf`, `en_wlc`, and `en_wsc`, installing only needed open ids. Call `lookup_book_scripture` with the passage book and chapter, and `search_books` with distinctive wording from the passage. For a Book that has a search index, target its exact id with `search_vector({query,resource})` if the tool supports the filter. Use vector leads with a `locus` only when `hit.bookResource ?? hit.resource` exactly matches the Book id. If a Book produced no phrase or index lead, use `grep_book({resource,query})` on distinctive wording. Then `read_book` with the exact Book id and the matching locus, returned unit, or index-link unit. Pass the returned `query` on an EPUB phrase lead. Cite `[<book id> <unit>]` from the read, not the lead; report missing witnesses or failed reads.

**Done when** each of those ids has notes or a recorded "no notes".

### 5. Find intertext

- `search_lexical` with a distinctive 2 to 4 word phrase from the ULT.
- If an original was read, `search_lexical` with that `resource` and the exact form quoted in step 3. Report it as a form match: the same written string.
- `search_vector` with the passage's idea in plain words. It searches every Search index already installed.

On the error "Topic search model is not downloaded":

1. Tell the user `search-en-ult` is about 220 MB, downloaded once.
2. Verify it is open in the Search rows. Call `install` with `{"ids": ["search-en-ult"]}`. Wait for it to return.
3. Call `search_vector` again with the same query.

If the user declines, the index is unavailable, or installation or vector search fails, the intertext is lexical-only; report the reason.

A Bible hit is a candidate until you `read` it in its own context; map the ULT vector hit `en-ult` to `en_ult`. A Book hit belongs with Book witnesses, not verse intertext. Drop a candidate that is about something else.

**Done when** each search has returned or its gap is named, and every intertext line has a context read.

### 6. Read the user's own notes

Search the repo for the reference (`Romans 8`, `Rom 8:28`, `ROM 8`) and for the passage's key terms. Cite each note by path as the user's prior work, beside the Saba resources. When a note and the Saba resources differ, report both.

**Done when** the repo search has been run and each matching note has been read, or the search found nothing.

### 7. Write up

Historical, cultural, or geographic background appears only when a note supplies it. A doctrinal framework appears only when a source uses it, or when the user's notes use it and the write-up attributes it to them. The synthesis is built from the sections above.

Keep the sections. Mark a section empty when it is empty.

```markdown
# <Reference> (<ULT>)

## Text
<ULT, one verse per line, as returned by read>

## Context
<Where the passage sits in the chapter: what precedes, what follows, who is speaking to whom.> [en_ult ...]

## Observations, verse by verse
### <ref>
- ULT / UST: <difference in rendering, if any> [en_ult ...] [en_ust ...]
- Original: <quoted form> [<original id> <ref>]. <What the tag, lexicon, or note says> [<source id> <ref or key>]
- Notes: <en_tn / en_tq points> [en_tn ...]
- Commentary: <Matthew Henry, Calvin, Keil and Delitzsch, each on its own line> [en_mhc ...] [en_calvin ...] [en_kd ...]

## Word study and other witnesses
<Include any relevant card, Westminster proofs, or Book sections read, each with its citation.>

## Intertext
- <ref>: <what it shares with the passage, from the read> [en_ult ...]

## Your notes
- <path>: <what the user already wrote> [notes/...]

## Synthesis
<What the passage says in the author's argument, built from the sections above. Where commentators differ, both are here.>

## Not covered
- <Question no installed resource answers. Name a listed resource id when one might.>

## Sources
<Every resource id and reference span read in this session, one per line.>
```

**Done when** every section is present or marked empty, and every interpretive claim has its citation bracket.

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
