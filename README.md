# tech-digest

Estratti quotidiani delle discussioni tech, in italiano e in inglese.
GitHub Pages li serve come Markdown grezzo; li legge [danieleirsuti.dev](https://danieleirsuti.dev).

- `https://irsooti.github.io/tech-digest/it/index.md`
- `https://irsooti.github.io/tech-digest/it/AAAA-MM-GG.md`
- gli stessi percorsi sotto `en/`

`.nojekyll` è necessario: senza, Pages convertirebbe in HTML i file con un front matter.

## Un estratto

Un file per giorno e per lingua, con la stessa data nel nome e nel front matter.
Un giorno esiste solo se c'è in entrambe le lingue.

`reviewed` dice se un estratto è stato revisionato: un estratto esce con `false`, e diventa `true` solo dopo una rilettura umana. Il valore è lo stesso nelle due lingue. Il sito, accanto all'estratto, avvisa che può contenere imprecisioni, oppure dice che è stato revisionato.

```md
---
date: 2026-01-31
lang: it
reviewed: false
---

## Titolo della discussione

Per [Nome](https://link-al-post) le cose stanno così. [Altro Nome](https://link-al-post) risponde che…

**Fact check**
Che cosa risulta dalla [fonte](https://link-alla-fonte).

**Interessi in gioco**
Il legame tra chi scrive e il prodotto.

**Toni**
Che cosa è stato scritto sopra le righe.

## Bit

- [Nome](https://link-al-post) pubblica una novità.
```

- Ogni `##` è una discussione. `## Bit` (`## Bits` in inglese) raccoglie le novità singole: è facoltativa e va per ultima.
- Le note chiudono la discussione, ognuna in un paragrafo suo che comincia con l'etichetta in grassetto, senza punto: `**Fact check**`, `**Interessi in gioco**`, `**Toni**` (in inglese `**Fact check**`, `**Interests at stake**`, `**Tone**`). Il sito le riconosce dal testo esatto.
- Ogni affermazione rimanda al post da cui viene. Se nelle risposte lette manca una posizione contraria, il testo lo dice.
- Niente HTML: il sito non lo interpreta. Link solo `http` o `https`.
- Mai post di account protetti: qui tutto è pubblico, cronologia e pull request comprese.

## L'indice

`index.md` elenca i giorni dal più recente, con i titoli delle discussioni (senza «Bit»). Non si scrive a mano: `node check.mjs` valida gli estratti e lo rigenera, `node check.mjs --check` controlla soltanto (lo fa anche ogni PR).

```md
## 2026-01-31

- Titolo della discussione
- Titolo della seconda discussione
```
