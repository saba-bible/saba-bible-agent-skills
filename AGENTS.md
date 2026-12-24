Skills live in `skills/<name>/SKILL.md`, one folder per skill, flat (no bucket folders until there are enough skills to need them).

Every skill must appear in three places: the `## Skills` list in `README.md` (name linked to its `SKILL.md`, one-line description), the `skills` array in `.claude-plugin/plugin.json`, and its own `agents/openai.yaml` beside `SKILL.md` (Codex picker metadata: `interface.display_name`, `interface.short_description`).

Every skill in this repo is **model-invoked**: omit `disable-model-invocation` from the frontmatter and omit the `policy` block from `agents/openai.yaml`. The `description` is model-facing and keeps its trigger phrasing ("Use when the user asks...") so auto-invocation fires.

Every skill carries the grounding rule from `README.md` (Saba MCP output and repo files only; no web, no memory; cite every claim; report gaps). Do not weaken it in one skill without changing it in all of them and in `README.md`.

Resource ids in skills must match the Saba catalog or installed `list_resources` rows. Do not invent ids. Only open ids go to `install`; personal ZIPs use `download_ipns` with an address supplied by the user. `read` is for Bibles, `read_commentary` for verse-tagged helps, `read_words` for tagged Bible verses, `read_occurrences` for ULT alignments, `read_lexicon` for entries, and `read_book` for Book units. `search_vector`, `search_books`, `grep_book`, and `lookup_book_scripture` Book hits are leads until read. Grammars and standalone Stories still have no read tool.

Each `SKILL.md` stays under 500 lines and self-contained: no `../other-skill/` links. If two skills need the same reference material, duplicate the few lines rather than adding a third file both point at.

No em-dashes in prose anywhere in this repo. Rewrite with a comma, colon, period, parentheses, or a conjunction.
