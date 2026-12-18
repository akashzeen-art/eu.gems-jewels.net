import fs from 'node:fs'

const t = fs.readFileSync('public/data/pages/k__10-mukhi-rudraksha.json', 'utf8')
const re = /RRCT[^"<]{0,60}/gi
const out = []
let m
while ((m = re.exec(t)) && out.length < 15) out.push(m[0])
console.log(out)

const counts = new Map()
for (const f of fs.readdirSync('public/data/pages')) {
  if (!f.endsWith('.json')) continue
  const text = fs.readFileSync(`public/data/pages/${f}`, 'utf8')
  for (const hit of text.match(/RRCT[^"<,]{0,40}/gi) || []) {
    counts.set(hit, (counts.get(hit) || 0) + 1)
  }
}
console.log([...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20))
