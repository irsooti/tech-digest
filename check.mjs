// Valida gli estratti e rigenera it/index.md ed en/index.md.
// node check.mjs            scrive gli indici
// node check.mjs --check    controlla soltanto
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = import.meta.dirname
const BRIEF = { it: 'Bit', en: 'Bits' }
const EDITORIAL = { it: 'Editoriale', en: 'Editorial' }
const NOTE = /^\*\*(Fact check|Interessi in gioco|Interests at stake|Toni|Tone)\*\*\n/
const NOTE_LABEL =
  /^\*\*(Fact check|Interessi in gioco|Interests at stake|Toni|Tone)\*\*/
const errors = []

const days = (lang) =>
  readdirSync(join(ROOT, lang))
    .filter((name) => name !== 'index.md')
    .map((name) => name.replace(/\.md$/, ''))

const links = (text) =>
  [...text.matchAll(/\]\(([^)\s]+)\)/g)].map(([, href]) => href)

// I link di un testo, senza i file delle immagini.
const hrefsOf = (text) =>
  links(text.replace(/^!\[[^\]\n]+\]\([^)\n]*\)/gm, ''))

const sameLinks = (a, b) => a.toSorted().join() === b.toSorted().join()

// Un'immagine è un paragrafo: la descrizione, il file e, sotto, la didascalia.
const IMAGE =
  /^!\[[^\]\n]+\]\(\.\.\/img\/((\d{4}-\d{2}-\d{2})-[0-9a-f]{8}-\d+x\d+\.webp)\)(\n[^\n]+)?$/
const MAX = { width: 1600, height: 2400, bytes: 1024 * 1024 }
const used = new Set()

// Con il nome dell'altra lingua, o le maiuscole sbagliate, resta un editoriale:
// così è un errore e non diventa una discussione.
const isEditorial = ({ title }) => /^editoriale?$/i.test(title)

const withoutImages = (body) =>
  body
    .split(/\n{2,}/)
    .filter((paragraph) => !IMAGE.test(paragraph))
    .join('\n\n')

// In Markdown separa i paragrafi anche una riga di soli spazi o tab, con
// qualunque fine riga: senza contarle, una nota passerebbe inosservata.
const hasNote = (body) =>
  body
    .replace(/\r\n?/g, '\n')
    .split(/\n(?:[ \t]*\n)+/)
    .some((paragraph) => NOTE_LABEL.test(paragraph))

// L'editoriale di Daniele, o null se non c'è.
function readEditorial(sections, { lang, date, reviewed, fail }) {
  const found = sections.filter(isEditorial)
  if (!found.length) return null

  const name = EDITORIAL[lang]
  if (found.length > 1) fail(`«${name}» compare più di una volta`)
  else if (found[0] !== sections[0]) {
    fail(`«${name}» deve essere la prima sezione`)
  }
  if (reviewed !== 'true') fail(`«${name}» richiede reviewed: true`)

  const pictures = []
  for (const { title, body } of found) {
    if (title !== name) fail(`«${title}» va scritto «${name}»`)
    if (!withoutImages(body).trim()) fail(`«${name}» è senza testo`)
    if (hasNote(body)) fail(`niente note in «${name}»`)
    pictures.push(...images(body, date, false, fail))
  }
  return {
    links: hrefsOf(found.map(({ body }) => body).join('\n\n')),
    pictures: pictures.join(),
  }
}

// Le immagini di una sezione, in ordine.
function images(body, date, brief, fail) {
  const found = []
  let notes = false
  for (const paragraph of body.split(/\n{2,}/)) {
    notes ||= NOTE.test(paragraph)
    const [, name, day] = IMAGE.exec(paragraph) ?? []
    if (!name) {
      if (paragraph.replace(/`[^`]*`/g, '').includes('![')) {
        fail(`immagine scritta male: «${paragraph.slice(0, 60)}»`)
      }
      continue
    }
    if (brief) fail(`«${name}»: niente immagini fra i Bit`)
    if (notes) fail(`«${name}»: le immagini vanno prima delle note`)
    if (day !== date) fail(`«${name}»: la data non è quella dell'estratto`)
    found.push(name)
    used.add(name)
  }
  return found
}

// Il nome dice impronta e misure: chi legge non deve aprire il file.
function checkImage(name) {
  const fail = (message) => errors.push(`img/${name}: ${message}`)
  const file = join(ROOT, 'img', name)
  if (!existsSync(file)) return fail('manca')

  const data = readFileSync(file)
  const kind = data.toString('latin1', 12, 16)
  if (
    data.toString('latin1', 0, 4) !== 'RIFF' ||
    data.toString('latin1', 8, 12) !== 'WEBP' ||
    !['VP8 ', 'VP8L', 'VP8X'].includes(kind)
  ) {
    return fail('non è un file WebP')
  }
  let size
  if (kind === 'VP8X') {
    size = [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
    // EXIF e XMP possono contenere posizione, autore e dispositivo.
    if (data[20] & 0b1100) fail('contiene metadati EXIF o XMP')
    if (data[20] & 0b10) fail('è animata')
  } else if (kind === 'VP8L') {
    const bits = data.readUInt32LE(21)
    size = [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]
  } else {
    size = [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff]
  }

  const [, hash, sizes] = /-([0-9a-f]{8})-(\d+x\d+)\.webp$/.exec(name)
  if (sizes !== size.join('x')) fail(`misura ${size.join('x')}`)
  if (!createHash('sha256').update(data).digest('hex').startsWith(hash)) {
    fail("l'impronta nel nome non è quella del file")
  }
  if (size[0] > MAX.width || size[1] > MAX.height) {
    fail(`supera ${MAX.width}x${MAX.height}`)
  }
  if (data.length > MAX.bytes) fail('supera 1 MB')
}

// Il sito legge ogni sezione con marked e scarta l'HTML, anche lasciato aperto:
// un commento senza fine porta via tutto il resto. Qui marked non c'è, quindi
// la regola è un po' più severa: fuori dal codice niente tag chiusi da `>`,
// niente `<!--`, `<?`, `<!x` e `<![`, e nessuna riga che comincia con un tag.
const HTML = /<\/?[a-z!][^>]*>|<(?:\?|!--|![a-z[])/i
// Anche dentro una citazione, un elenco o una casella da spuntare.
const HTML_LINE =
  /^(?:[\s>]|[-*+]\s|\d+[.)]\s|\[[ x]\]\s)*<\/?[a-z]/im

function hasHtml(section) {
  const text = section.replace(/\r\n?/g, '\n')
  const [title] = text.split('\n', 1)
  const body = withoutFences(text.slice(title.length))
  return [title, ...body.split(/\n(?: *\n)+/)]
    .map(withoutCode)
    .some((paragraph) => HTML.test(paragraph) || HTML_LINE.test(paragraph))
}

// Per marked una riga con un tab non separa i paragrafi.
const isBlank = (line = '') => /^ *$/.test(line)

// Un recinto di codice, anche in un elenco o in una citazione.
const FENCE =
  /^((?:[\s>]|[-*+]\s|\d+[.)]\s|\[[ x]\]\s)*)(`{3,}(?!.*`)|~{3,})/i

// Toglie i blocchi di codice. Al primo recinto dubbio si ferma e il resto è
// testo: accoppiato male, nasconderebbe ciò che sta fra due blocchi.
function withoutFences(text) {
  const lines = text.split('\n')
  const kept = []
  for (let i = 0; i < lines.length; i++) {
    const [, prefix, fence] = FENCE.exec(lines[i]) ?? []
    if (!fence) {
      kept.push(lines[i])
      continue
    }
    const clear =
      /^ {0,3}$/.test(prefix) ||
      // Rientrato di più, dopo una riga di testo la continua.
      (/^ +$/.test(prefix) && isBlank(lines[i - 1])) ||
      // Una citazione attaccata a un elenco ne fa parte.
      (prefix === '> ' &&
        isBlank(lines.slice(0, i).findLast((line) => !line.startsWith('>'))))
    const end = clear ? fenceEnd(lines, i + 1, prefix, fence) : -1
    if (end < 0) return [...kept, ...lines.slice(i)].join('\n')
    kept.push('')
    i = end
  }
  return kept.join('\n')
}

// La riga che chiude il blocco, o -1 se manca, se è rientrata in un altro modo
// o se prima finisce l'elenco o la citazione.
function fenceEnd(lines, start, prefix, fence) {
  for (let i = start; i < lines.length; i++) {
    const line = lines[i]
    if (!line.startsWith(prefix) && line.trim() !== prefix.trim()) return -1
    const rest = line.slice(prefix.length)
    if (/^\s*[`~]+\s*$/.test(rest) && rest.trim().startsWith(fence)) {
      return rest.startsWith(fence) ? i : -1
    }
  }
  return -1
}

// Righe che aprono un blocco: lì il codice in linea si interrompe.
const BLOCK_LINE =
  /^(?:\s|[#>|=~<]|```|[-*+]\s|\d+[.)]|([-*_])(?:\s*\1){2})/m
// La riga di trattini sotto l'intestazione di una tabella.
const TABLE_LINE = /^[\s>|:*+-]*-[\s|:-]*$/m
// Un apice inverso che per marked sta in un link, in un attributo o dopo `~`.
const LOST_BACKTICK =
  /\]\((?:[^)]*|\S*)`|(?::\/\/|www\.)\S*`|<[a-z][^>]*=\s*(?:"[^"]*|'[^']*)`|~`/i

const tildes = (text) => text.match(/~+/g) ?? []

// Toglie il codice in linea. Se non è sicuro che marked accoppi gli apici
// inversi allo stesso modo, lascia il paragrafo com'è: meglio un rifiuto di
// troppo che un testo che sparisce dal sito.
function withoutCode(paragraph) {
  const codes = []
  let text = ''
  let last = 0
  for (const { 0: match, 1: ticks, 2: code, index } of paragraph.matchAll(
    /\\[\s\S]|(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)|`+/g,
  )) {
    if (!ticks) continue
    text += paragraph.slice(last, index)
    codes.push({ code, before: text })
    text += '`'
    last = index + match.length
  }
  text += paragraph.slice(last)
  // Fra `x <y` e un `>` più avanti, marked non riconosce il codice quando
  // cerca dove finisce il grassetto.
  const fakeTag =
    /<(?! )[^<>]*`/.test(text) && /<(?! )[^<>]*`[^<>]*>/.test(paragraph)
  const emphasis = ['*', '_'].filter((mark) => text.includes(mark))
  const doubtful =
    LOST_BACKTICK.test(text) ||
    codes.some(
      ({ code, before }) =>
        (paragraph.includes('``') && /[\]*_~]/.test(code)) ||
        tildes(code).some((run) => tildes(before).includes(run)) ||
        (fakeTag && emphasis.some((mark) => code.includes(mark))) ||
        (code.includes('\n') && BLOCK_LINE.test(paragraph)) ||
        (code.includes('|') && TABLE_LINE.test(paragraph)),
    )
  return doubtful ? paragraph : text
}

function read(lang, date) {
  const file = `${lang}/${date}.md`
  const fail = (message) => errors.push(`${file}: ${message}`)

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    fail('il nome deve essere AAAA-MM-GG.md')
  }
  if (!existsSync(join(ROOT, file))) {
    fail('manca: ogni giorno va pubblicato in entrambe le lingue')
    return null
  }

  const source = readFileSync(join(ROOT, file), 'utf8')
  const head = source.match(/^---\ndate: (.+)\nlang: (.+)\nreviewed: (.+)\n---\n/)
  if (!head || head[1] !== date || head[2] !== lang) {
    fail('front matter assente o diverso da nome e cartella')
    return null
  }
  if (head[3] !== 'true' && head[3] !== 'false') {
    fail('reviewed deve essere true o false')
  }

  const [before, ...parts] = source.slice(head[0].length).split(/^## /m)
  if (before.trim()) fail('testo prima del primo ##')
  const sections = parts.map((part) => {
    const end = part.indexOf('\n')
    return { title: part.slice(0, end).trim(), body: part.slice(end).trim() }
  })
  const editorial = readEditorial(sections, {
    lang,
    date,
    reviewed: head[3],
    fail,
  })
  const others = sections.filter((section) => !isEditorial(section))
  const discussions = others.filter(({ title }) => title !== BRIEF[lang])

  if (!discussions.length) fail('nessuna discussione')
  if (sections.slice(0, -1).some(({ title }) => title === BRIEF[lang])) {
    fail(`«${BRIEF[lang]}» deve essere l'ultima sezione`)
  }
  const pictures = []
  for (const { title, body } of others) {
    if (!title || !body) fail('sezione senza titolo o senza testo')
    if (links(title).length) fail(`link nel titolo «${title}»`)
    pictures.push(images(body, date, title === BRIEF[lang], fail).join())
    // Il link alla fonte di un'immagine non è un link a un post.
    if (!links(withoutImages(body)).length) {
      fail(`nessun link a un post in «${title}»`)
    }
  }
  const hrefs = hrefsOf(source)
  for (const href of hrefs) {
    if (!/^https?:\/\//.test(href)) fail(`link non ammesso: ${href}`)
  }
  // Una sezione alla volta, come il sito: un apice inverso spaiato non deve
  // accoppiarsi con quello di un'altra.
  if ([before, ...parts].some(hasHtml)) fail('contiene HTML')

  return {
    titles: discussions.map(({ title }) => title),
    links: hrefs,
    pictures: pictures.join('|'),
    editorial,
    reviewed: head[3],
  }
}

const dates = [...new Set([...days('it'), ...days('en')])].sort().reverse()
const index = { it: '---\nlang: it\n---\n', en: '---\nlang: en\n---\n' }

for (const date of dates) {
  const it = read('it', date)
  const en = read('en', date)
  if (!it || !en) continue

  if (it.titles.length !== en.titles.length) {
    errors.push(`${date}: numero di discussioni diverso fra le lingue`)
  }
  if (!sameLinks(it.links, en.links)) {
    errors.push(`${date}: i link non coincidono fra le lingue`)
  }
  if (it.pictures !== en.pictures) {
    errors.push(`${date}: le immagini non coincidono fra le lingue`)
  }
  if (!it.editorial !== !en.editorial) {
    errors.push(`${date}: editoriale in una sola lingua`)
  } else if (it.editorial) {
    if (!sameLinks(it.editorial.links, en.editorial.links)) {
      errors.push(`${date}: i link dell'editoriale non coincidono fra le lingue`)
    }
    if (it.editorial.pictures !== en.editorial.pictures) {
      errors.push(
        `${date}: le immagini dell'editoriale non coincidono fra le lingue`,
      )
    }
  }
  if (it.reviewed !== en.reviewed) {
    errors.push(`${date}: reviewed diverso fra le lingue`)
  }
  for (const [lang, { titles }] of Object.entries({ it, en })) {
    index[lang] += `\n## ${date}\n\n${titles.map((t) => `- ${t}\n`).join('')}`
  }
}

used.forEach(checkImage)
if (existsSync(join(ROOT, 'img'))) {
  for (const name of readdirSync(join(ROOT, 'img'))) {
    if (!used.has(name)) errors.push(`img/${name}: nessun estratto la usa`)
  }
}

for (const lang of ['it', 'en']) {
  const file = join(ROOT, lang, 'index.md')
  if (!process.argv.includes('--check')) {
    if (!errors.length) writeFileSync(file, index[lang])
  } else if (!existsSync(file) || readFileSync(file, 'utf8') !== index[lang]) {
    errors.push(`${lang}/index.md: non aggiornato, esegui node check.mjs`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`${dates.length} giorni validi`)
