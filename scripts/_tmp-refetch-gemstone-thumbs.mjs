/**
 * Re-download original CloudFront gemstone category thumbnails and
 * write clean 300×300 JPGs with object-fit:contain (no crop).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const outDir = path.join(root, 'public', 'image', 'gemstone')
const SIZE = 300
const INSET = 18 // white margin inside 300×300

// slug -> current local filename (from live catalog)
const page = JSON.parse(
  fs.readFileSync(path.join(root, 'public', 'data', 'pages', 'p__natural-jyotish-gemstones.json'), 'utf8'),
)
const localBySlug = new Map()
for (const c of page.page?.children || []) {
  const slug = String(c.slug || c.to || '').replace(/^\//, '')
  const img = String(c.img || c.image || '')
  const base = path.basename(img)
  if (slug && base) localBySlug.set(slug, base)
}

// slug -> original CloudFront URL (from git HEAD before local overwrite)
const headJson = execFileSync('git', ['show', 'HEAD:public/data/pages/p__natural-jyotish-gemstones.json'], {
  cwd: root,
  encoding: 'utf8',
  maxBuffer: 10 * 1024 * 1024,
})
const headPage = JSON.parse(headJson)
const urlBySlug = new Map()
for (const c of headPage.page?.children || []) {
  const slug = String(c.slug || c.to || '').replace(/^\//, '')
  const img = String(c.img || c.image || '')
  if (slug && /^https?:\/\//i.test(img)) urlBySlug.set(slug, img)
}

async function download(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return Buffer.from(await res.arrayBuffer())
}

function fitContainJpeg(inputBuf, outPath) {
  // Use PowerShell System.Drawing for contain resize (no sharp on this machine)
  const tmpIn = path.join(outDir, `_tmp_in_${Date.now()}_${Math.random().toString(36).slice(2)}.bin`)
  fs.writeFileSync(tmpIn, inputBuf)
  const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${tmpIn.replace(/'/g, "''")}')
$out = New-Object System.Drawing.Bitmap ${SIZE}, ${SIZE}
$g = [System.Drawing.Graphics]::FromImage($out)
$g.Clear([System.Drawing.Color]::White)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$inner = ${SIZE} - (2 * ${INSET})
$scale = [Math]::Min($inner / [double]$src.Width, $inner / [double]$src.Height)
$dw = [int][Math]::Round($src.Width * $scale)
$dh = [int][Math]::Round($src.Height * $scale)
$dx = [int]((${SIZE} - $dw) / 2)
$dy = [int]((${SIZE} - $dh) / 2)
$g.DrawImage($src, $dx, $dy, $dw, $dh)
$g.Dispose(); $src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L
$out.Save('${outPath.replace(/'/g, "''")}', $codec, $ep)
$out.Dispose()
Remove-Item -Force '${tmpIn.replace(/'/g, "''")}'
Write-Output ("ok ${SIZE} draw=$dw x $dh inset=${INSET}")
`
  const result = execFileSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8' })
  return result.trim()
}

const jobs = []
for (const [slug, file] of localBySlug) {
  const url = urlBySlug.get(slug)
  if (!url) {
    console.log('SKIP no CloudFront URL', slug, file)
    continue
  }
  jobs.push({ slug, file, url })
}

console.log(`Refetching ${jobs.length} gemstone thumbs → ${SIZE}×${SIZE} contain…`)
for (const job of jobs) {
  try {
    const buf = await download(job.url)
    const outPath = path.join(outDir, job.file)
    const msg = fitContainJpeg(buf, outPath)
    console.log(`OK ${job.file} ← ${path.basename(job.url)} (${msg})`)
  } catch (err) {
    console.error(`FAIL ${job.file}:`, err.message || err)
  }
}
console.log('Done.')
