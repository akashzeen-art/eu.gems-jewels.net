import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const detailsDir = path.join(root, 'public/data/product-details')
const { CURATED_PUJAS } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)

for (const p of CURATED_PUJAS) {
  const slug = p.slug
  const file = path.join(detailsDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
  const d = JSON.parse(fs.readFileSync(file, 'utf8'))
  const level = Number(d.info?.level)
  const mt = Number(d.info?.mainprodtype || d.raw?.mainprodtype)
  const name = d.raw?.product_name || d.raw?.name
  const img = d.raw?.image_url?.[0]?.path || d.raw?.thumbnail || ''
  const localImg = String(img).startsWith('/image/')
    ? fs.existsSync(path.join(root, 'public', img.replace(/^\//, '')))
    : null
  const ok = level === 4 && Boolean(d.raw) && mt === 1
  if (!ok || localImg === false) {
    console.log('ISSUE', {
      slug,
      level,
      mt,
      name,
      hasRaw: Boolean(d.raw),
      synth: Boolean(d.synthesized),
      img,
      localImg,
      size: fs.statSync(file).size,
    })
  } else {
    console.log('OK', slug, name, `mt=${mt}`, localImg === null ? 'cdn/other' : 'local-img')
  }
}
