/**
 * Slug resolver — local static only.
 * buy/* → product-details shard; otherwise → page shard.
 * No admin.rudraksha-ratna.com calls.
 */

import { loadPageShard, loadProductDetail } from './_localData.js'

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  try {
    const slug = String(req.query.slug || req.body?.slug_value || req.body?.slug || '')
      .replace(/^\//, '')
    if (!slug) {
      res.status(400).json({ status: 'error', msg: 'slug required', data: [] })
      return
    }

    if (slug.startsWith('buy/')) {
      try {
        const data = await loadProductDetail(req, slug)
        if (data?.info) {
          res.status(200).json({ status: 'success', data: [data.info] })
          return
        }
        if (data?.raw) {
          res.status(200).json({
            status: 'success',
            data: [{
              level: 4,
              mainprodtype: Number(data.raw.mainprodtype) || 5,
              slug_value: slug,
              product_list: false,
            }],
          })
          return
        }
      } catch {
        /* not found */
      }
      res.status(404).json({ status: 'error', msg: 'Slug not found', data: [] })
      return
    }

    try {
      const bundle = await loadPageShard(req, slug)
      const page = bundle.page
      const cat = bundle.category
      res.status(200).json({
        status: 'success',
        data: [{
          mainprodtype: page?.mainprodtype || cat?.mainprodtype || 5,
          level: page?.level || cat?.level || 2,
          product_list: page?.mode === 'products',
          slug_value: slug,
        }],
      })
      return
    } catch {
      res.status(404).json({ status: 'error', msg: 'Slug not found', data: [] })
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ status: 'error', msg: err.message || 'Server error', data: [] })
  }
}
