/**
 * Product detail API — local static only.
 * Serves /data/product-details/{slug}.json. No admin.rudraksha-ratna.com calls.
 */

import { loadProductDetail } from './_localData.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  try {
    const slug = String(req.query.slug || '').replace(/^\//, '')
    if (!slug) {
      res.status(400).json({ status: 'error', msg: 'slug required' })
      return
    }

    let data
    try {
      data = await loadProductDetail(req, slug)
    } catch {
      res.status(404).json({ status: 'error', msg: 'Product not found' })
      return
    }

    if (!data?.raw) {
      res.status(404).json({ status: 'error', msg: 'Product not found' })
      return
    }

    res.status(200).json({
      status: 'success',
      data: {
        info: data.info || {
          level: 4,
          mainprodtype: data.raw?.mainprodtype || 5,
          slug_value: slug,
          product_list: false,
        },
        raw: data.raw,
        synthesized: false,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ status: 'error', msg: err.message || 'Server error' })
  }
}
