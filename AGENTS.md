The digest format is in the [README](README.md). After any change to a digest, run `node check.mjs`.

**Privacy (GDPR):** digests talk about real people who didn't ask for it, and everything here is public: files, commits, pull requests and history. The privacy notice is at [danieleirsuti.dev/en/privacy](https://danieleirsuti.dev/en/privacy#digest).

## When you write a digest

- Report only what the discussion needs about a person: name, link to the post, what they wrote and, if relevant, their job. The job must come from a public source.
- Leave out, even when a public post says it: health, sex life and sexual orientation, religion, political opinions, ethnic origin, trade union membership, crimes and criminal allegations, private addresses and contacts, family, data about minors. If the discussion doesn't stand without that detail, skip the discussion.
- "Toni" / "Tone" describes the text, not the person. "Interessi in gioco" / "Interests at stake" reports documented ties, not suspicions.
- If the sources, the data collected or the AI used change, the privacy notice becomes false: tell Daniele and update it in the `brutal-irsooti` repo.

## When someone asks to be removed or corrected

1. Search for their name, handle and links in every digest, in both `it/` and `en/`.
2. Remove or correct them in both languages, including other people's sentences that reveal who is meant. If a discussion no longer stands, remove it entirely.
3. Run `node check.mjs`, which regenerates the indexes.
4. Never write who made the request, or why, in commits, pull requests, branches or files: it would stay public. "Correzione dell'estratto del YYYY-MM-DD" is enough.
5. Remind Daniele that earlier versions stay in the history. Rewriting it is up to Daniele: don't do it on your own.
6. Whoever was removed must not come back in later digests. The list of these people can't live here: ask Daniele where it is kept.

A reply is due within one month. If it isn't clear whether to accept a request, or whether something can be published, ask Daniele instead of deciding.
