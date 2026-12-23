---
name: saba-bible-word-study
description: Study a Bible word from Saba tags, lexica, and alignments. Use when the user asks for a word study, the meaning or morphology of a word in a verse, or the uses of a lemma or Strong's code.
---

# Saba Bible Word Study

## The grounding rule

Use only Saba MCP output and files already in the user's repository. No web search or fetch, other MCP servers, or definitions or parses from memory. Cite every claim by resource id and reference or entry key (`[grc_na28 MAT 8:26]`, `[bundled/thayer G3640]`) or repo path. Report gaps and name the relevant catalog id when known. A short gloss is evidence for an entry, not proof that every sense applies to the verse.

## 1. Find the tagged seed

Check for `list_resources` with `kind`, `install`, `read`, `read_words`, `read_occurrences`, `read_lexicon`, and `search_lexical` if looking up an anchor from a surface or gloss. If missing, follow Prerequisite. Call `list_resources` for Bible and Lexicon availability. Install missing open resources only as needed: `en_ult` for English alignment and occurrences, `el-x-koine_ugnt` for Greek fallback, `hbo_uhb` for Hebrew tags. Use only explicit ids with `open: true`; no `all` or automatic personal downloads.

- Accept a verse plus a surface form, lemma, Strong's code, or English gloss. Use `read_words({resource,book,chapter,verse})`. Match what is returned in `words` (`surface`, `lemma`, `strong`, `morph`, optional `original` and `gloss`). For an English seed, use the aligned `en_ult` surface and any English metadata actually returned. Its `surface` is English, never the original form; cite `original` if the alignment supplies it. Join it to an original tag within the verse by lemma and Strong's when both are available, or by the available selector when unambiguous. Accept equivalent padded and standard Strong's forms (e.g. `G36400` and `G3640`); keep Greek accents and breathings when distinguishing lemmas.
- For an English phrase, also match adjacent ULT surfaces that share the same lemma and Strong's (for example, the aligned words of one phrase). A gloss that is not literal verse wording can be matched against the returned gloss or an installed lexicon entry for a candidate verse tag. Read and cite that entry before using it as disambiguating evidence.
- For Greek, prefer `grc_na28` tags when installed. If no corresponding tag is available, use `el-x-koine_ugnt` or explicitly attribute a seed available only in `en_ult` alignment. For Hebrew, use `hbo_uhb` tags or `en_ult` alignment; installed `hbo_bhs` is the critical quotation, not a tagging source. Use `read` for the text quotation: Greek `grc_na28` then `el-x-koine_ugnt`; Hebrew `hbo_bhs` then `hbo_uhb`. Cite that text separately from the tags. For `original`, quote a matching form from the chosen text if supported, otherwise quote the tagged original form with its own citation, or mark it missing. Do not copy English `surface` into `original`.
- If given only a lemma or Strong's code, use `read_occurrences` to find an anchor verse, then confirm the tagged seed there. If given only a surface or gloss, use `search_lexical` on the appropriate installed Bible (`en_ult` for English) and confirm any anchor via `read_words`. Ask for a reference or clearer seed if the calls cannot establish an anchor or match. Do not treat a lexical hit as a lemma match.
- One distinct matching lemma gets one card. If the verse evidence supports multiple distinct lemmas and the query does not distinguish them, show one card per match in verse order without asking the reader to choose. Keep evidence, Strong's, morphology, translation counts and occurrences separate for each. Repeated tags for the same lemma do not create extra cards; cite any different parses for the matching tokens without conflating them.

Example: For "the" in Genesis 1:1, call `read_words({resource:"en_ult",book:"GEN",chapter:1,verse:1})` and inspect the returned `words` with `surface` equal to `the`. In the full aligned ULT, the occurrences in "the beginning", "the heavens", and "the earth" have three distinct tagged lemmas, in that order [en_ult GEN 1:1]. Verify that the cards match the distinct lemmas in the actual response. These are alignments of English tokens, not claims that each lemma means "the". If the local text does not return the same tags, use the returned evidence and report any gap.

## 2. Read the corpus lexica

Use `read_lexicon({resource,key})` for each installed applicable lexicon. Use Strong's code or the corresponding folder key, except use the Greek lemma for LSJ, the Hebrew/Aramaic lemma for Jastrow (or a known entry id), and a grounded English gloss for Easton's. For Louw-Nida use the Strong's lookup; a domain-shaped entry that cannot be found by the supported key is `not found`, not an invented domain number.

- Greek, in order: BDAG (`bundled/bdag`), Thayer (`bundled/thayer`), UGL (`en_ugl`), LSJ (`bundled/lsj`), Louw-Nida (`bundled/louwnida`).
- Hebrew/Aramaic, in order: BDB (`bundled/bdb`), HALOT (`bundled/halot`), CHALOT (`bundled/chalot`), UHL (`en_uhl`), Jastrow (`bundled/jastrow`).
- Both: Easton's (`bundled/ebd`) last. Keep the other corpus off the card.

For `ok`, quote a brief excerpt of `text` and cite the resource and returned key. Keep every applicable row, marking an absent install `not installed` and a missed entry or unavailable lookup key `not found`. Name tool errors separately rather than presenting them as misses.

## 3. Read ULT alignments

For each lemma, call `read_occurrences({lemma,strong,offset:0,limit:12})` with both selectors whenever the tags supply them. The lookup folds lemma accents and breathings; Strong's helps separate Greek forms that fold to the same spelling. Use only one selector if that is all the evidence supports. If the available selectors still cannot separate competing lemmas, name the gap instead of attributing combined totals or translations to either lemma. Do not broaden an empty two-selector result to a known ambiguous selector.

Display the returned `translations` as ULT surfaces and counts across all matching alignments, not just the visible hits. A source occurrence can account for several translated words. Use the returned `total` and show at most the first 12 hits by default. Keep the returned order and cite each hit's `resource` and `ref` with a brief extract from its `text`.

If asked for more, reuse that card's selector and use the exact returned `nextOffset`; `null` means there is no next page. Keep the total and counts separate from the page size. Distinguish an empty successful result from a missing install or tool error.

## 4. Render the card

Keep the labels, order and blank lines below. Replace each placeholder, use `not installed` for a known missing resource and `not found` for a missing tag, gloss, or successful empty lookup. Keep the rows when there is a gap; mark a tool failure separately. Cite the tag source on lemma, Strong's and morphology, the source of the gloss, and the original form as needed. For aggregate counts cite the `en_ult` occurrence selector.

```text
WORD STUDY
lemma        <lemma>
strong       <code>
morph        <code>
original     <surface>
ref          <USFM ref>
text         <resource id>
gloss        <gloss or not found>

LEXICA
<lexicon>    <brief or not installed or not found>

TRANSLATION  en_ult
  <surface>     <count>

OCCURRENCES  <shown> of <total>
  <resource id> <REF>   <short line>
```

Repeat the template rows for every relevant lexicon, translation and hit. Keep the translation and occurrence headings and add a `not found` or `not installed` row if empty; never invent a numeric total when the call failed. Format hit citations as `[<resource id> <REF>]`. After each card, give its `read` quotation with citation (or name the text gap). For Hebrew this is the BHS line when installed, even when UHB or ULT supplies the tags. Do not fill missing glosses from memory.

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
