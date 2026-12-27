// Valida gli estratti e rigenera it/index.md ed en/index.md.
// node check.mjs            scrive gli indici
// node check.mjs --check    controlla soltanto
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = import.meta.dirname
const BRIEF = { it: 'Bit', en: 'Bits' }
const errors = []

const days = (lang) =>
  readdirSync(join(ROOT, lang))
    .filter((name) => name !== 'index.md')
    .map((name) => name.replace(/\.md$/, ''))

const links = (text) =>
  [...text.matchAll(/\]\(([^)\s]+)\)/g)].map(([, href]) => href)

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
  const discussions = sections.filter(({ title }) => title !== BRIEF[lang])

  if (!discussions.length) fail('nessuna discussione')
  if (sections.slice(0, -1).some(({ title }) => title === BRIEF[lang])) {
    fail(`«${BRIEF[lang]}» deve essere l'ultima sezione`)
  }
  for (const { title, body } of sections) {
    if (!title || !body) fail('sezione senza titolo o senza testo')
    if (links(title).length) fail(`link nel titolo «${title}»`)
    if (!links(body).length) fail(`nessun link a un post in «${title}»`)
  }
  for (const href of links(source)) {
    if (!/^https?:\/\//.test(href)) fail(`link non ammesso: ${href}`)
  }
  if (/<\/?[a-z!][^>]*>/i.test(source.replace(/`[^`]*`/g, ''))) {
    fail('contiene HTML')
  }

  return {
    titles: discussions.map(({ title }) => title),
    links: links(source),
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
  if (it.links.toSorted().join() !== en.links.toSorted().join()) {
    errors.push(`${date}: i link non coincidono fra le lingue`)
  }
  if (it.reviewed !== en.reviewed) {
    errors.push(`${date}: reviewed diverso fra le lingue`)
  }
  for (const [lang, { titles }] of Object.entries({ it, en })) {
    index[lang] += `\n## ${date}\n\n${titles.map((t) => `- ${t}\n`).join('')}`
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
