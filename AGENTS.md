The digest format is in the [README](README.md). After any change to a digest, run `node check.mjs`.

**Privacy (GDPR):** digests talk about real people who didn't ask for it, and everything here is public: files, commits, pull requests and history. The privacy notice is at [danieleirsuti.dev/en/privacy](https://danieleirsuti.dev/en/privacy#digest).

## When you write a digest

- First read who must not appear, one profile per line: `git fetch https://github.com/irsooti/tech-digest-private.git main && git show FETCH_HEAD:non-compaiono.txt`. Don't initialize the `private` submodule for this: git refuses to remove a temporary worktree that contains one. Don't quote, link or mention them, even through other people's words. If you can't read the list, stop and tell Daniele: don't publish without it.
- Report only what the discussion needs about a person: name, link to the post, what they wrote and, if relevant, their job. The job must come from a public source.
- Leave out, even when a public post says it: health, sex life and sexual orientation, religion, political opinions, ethnic origin, trade union membership, crimes and criminal allegations, private addresses and contacts, family, data about minors. If the discussion doesn't stand without that detail, skip the discussion.
- "Toni" / "Tone" describes the text, not the person. "Interessi in gioco" / "Interests at stake" reports documented ties, not suspicions.
- Changed positions: start from the topic, not from the person. Search the digests already published in this repo for the same topic. If someone quoted today took a clearly different position there, you may say so when it helps the discussion, with the date and links to both posts: "A ottobre [Nome](link) sosteneva il contrario: [post](link)." Reread both posts first, and describe the change without judging it: people change their minds, and an earlier digest may have been wrong. If you can't open one of them, leave it out. Don't search for a person's older posts elsewhere, and don't keep notes or files about people.
- Never write an editorial (`## Editoriale` / `## Editorial`) or change its meaning: it is Daniele's own text. You may draft the English from their Italian when they ask; they reread it before it is published. The privacy rules above apply to it too. If a removal request touches it, ask Daniele how to reword it.
- Don't add images on your own: Daniele chooses them. When asked to add one, follow the README and look at it first: no screenshots of posts, and nobody from the exclusion list visible in it.
- If the sources, the data collected or the AI used change, the privacy notice becomes false: tell Daniele and update it in the `brutal-irsooti` repo.

## When someone asks to be removed or corrected

1. Search for their name, handle and links in every digest, in both `it/` and `en/`.
2. Remove or correct them in both languages, including other people's sentences that reveal who is meant. Open the images in `img/` too: a search doesn't find a name or a face in them. Delete the file, not just the paragraph. If a discussion no longer stands, remove it entirely.
3. Run `node check.mjs`, which regenerates the indexes.
4. Never write who made the request, or why, in commits, pull requests, branches or files: it would stay public. "Correzione dell'estratto del YYYY-MM-DD" is enough.
5. Remind Daniele that earlier versions stay in the history. Rewriting it is up to Daniele: don't do it on your own.
6. If they don't want to appear again, add their profile to `private/non-compaiono.txt` and push it to `tech-digest-private`: only the profile, no name, date or reason. Never copy anything from `private/` into this repo.
7. Check LinkedIn too: Daniele may have shared that digest there. For each digest you changed, run `git fetch https://github.com/irsooti/tech-digest-private.git main && git show FETCH_HEAD:linkedin/YYYY-MM-DD.json`. If the file exists, ask Daniele to check the post and its first comment, and to correct or delete them: changing the digest doesn't change LinkedIn. When `post` is an id, the post is at `https://www.linkedin.com/feed/update/<post>/`; otherwise Daniele has to look for it on their profile.

A reply is due within one month. If it isn't clear whether to accept a request, or whether something can be published, ask Daniele instead of deciding.
