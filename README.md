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

- Ogni `##` è una discussione, tranne l'[editoriale](#leditoriale) e i Bit. `## Bit` (`## Bits` in inglese) raccoglie le novità singole: è facoltativa e va per ultima.
- Le note chiudono la discussione, ognuna in un paragrafo suo che comincia con l'etichetta in grassetto, senza punto: `**Fact check**`, `**Interessi in gioco**`, `**Toni**` (in inglese `**Fact check**`, `**Interests at stake**`, `**Tone**`). Il sito le riconosce dal testo esatto.
- Ogni affermazione rimanda al post da cui viene. Se nelle risposte lette manca una posizione contraria, il testo lo dice.
- Niente HTML: il sito non lo interpreta. Link solo `http` o `https`.
- Mai post di account protetti: qui tutto è pubblico, cronologia e pull request comprese.

## Le immagini

Un'immagine è un paragrafo della discussione, prima delle note, o dell'[editoriale](#leditoriale):

```md
![Che cosa si vede, per chi non la vede](../img/2026-01-31-0a1b2c3d-1600x900.webp)
Didascalia, se serve. Fonte: [Nome](https://link-alla-fonte).
```

- Solo grafici, schermate di prodotti e immagini proprie. Niente schermate di post: si cita il testo, con il link. Niente persone che non vogliono comparire.
- La descrizione è obbligatoria e tradotta nelle due lingue. La fonte (in inglese `Source:`) si può omettere solo se l'immagine è propria, e il suo link non conta come link a un post.
- Il file sta in `img/`, uno solo per le due lingue. Il nome è la data dell'estratto, i primi 8 caratteri dello SHA-256 e le misure in pixel.
- Solo WebP, fino a 1600x2400 e 1 MB, senza metadati EXIF o XMP.
- Niente immagini fra i Bit. Un file che nessun estratto usa va cancellato.

## L'editoriale

Un estratto può aprirsi con un breve editoriale di Daniele:

```md
## Editoriale

Il commento di Daniele, anche con un [link](https://example.com).
```

**Per ora non va usato in nessun estratto:** prima devono gestirlo sia il sito sia redazione. Fino ad allora comparirebbe come una discussione qualsiasi, senza firma.

- Lo scrive e lo firma Daniele, mai un'AI. Un'AI può preparare la versione inglese, che Daniele rilegge prima di pubblicare. La firma è la stessa nelle due lingue e la mette il sito: nel file non c'è.
- È facoltativo, uno solo, sempre la prima sezione. Il titolo è esattamente `## Editoriale` (`## Editorial` in inglese): con maiuscole diverse, o con il nome dell'altra lingua, è un errore.
- Deve esserci in entrambe le lingue e solo con `reviewed: true`.
- Uno o più paragrafi, meglio se pochi. I link sono facoltativi, ma gli stessi nelle due lingue. Può avere [immagini](#le-immagini), con le stesse regole delle discussioni e nello stesso ordine nelle due lingue, ma non solo immagini: la didascalia non conta come testo. Niente note.
- Non è una discussione: non serve un link a un post e non compare in `index.md`.

## L'indice

`index.md` elenca i giorni dal più recente, con i titoli delle discussioni (senza l'editoriale e «Bit»). Non si scrive a mano: `node check.mjs` valida gli estratti e lo rigenera, `node check.mjs --check` controlla soltanto (lo fa anche ogni PR).

```md
## 2026-01-31

- Titolo della discussione
- Titolo della seconda discussione
```
