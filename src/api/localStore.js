/**
 * Catalogue client — static-only.
 * Pages and products load from /data/pages and /data/product-details.
 * Curated pujas can synthesize from in-app data when a shard is missing.
 * (Live Panditji + payments still use their own remote APIs.)
 */

import {
  filterCatalogChildren,
  filterCatalogProducts,
  FLATTEN_IDOL_TO_PRODUCTS_SLUGS,
} from '../data/catalogFilters'
import { mapRudrakshaSectionImages } from '../data/rudrakshaRegular'
import { mapYantraSectionImages } from '../data/yantraImages'
import { mapGemstoneSectionImages } from '../data/gemstoneImages'
import { mapPujaSectionImages } from '../data/pujaImages'
import { mapBrassIdolSectionImages } from '../data/brassIdolImages'
import { mapJavaRudrakshaChildImages } from '../data/javaRudrakshaImages'
import { mapIdolsHomeSectionImages } from '../data/idolsHomeImages'
import { getCategoryBannerOverride } from '../data/categoryBannerImages'
import { CURATED_PUJA_BY_SLUG, PUJA_PRICE_OVERRIDES } from '../data/curatedPujas'
import { getRudrakshaFixedPrice } from '../data/rudrakshaRegular'
import { getIdolFixedPrice } from '../data/idolFixedPrices'
import { getYantraFixedPrice } from '../data/yantraFixedPrices'
import { getGemstoneFixedPrice } from '../data/gemstoneFixedPrices'

/** Overlay the catalogue prices you supplied (Rudraksha / Idol / Yantra / Gemstone / Puja). */
function applyFixedCataloguePrices(list = []) {
  return (list || []).map((item) => {
    if (!item) return item
    const slug = String(item.slug || item.to || '').replace(/^\//, '')
    const fixed =
      getRudrakshaFixedPrice(slug) ??
      getIdolFixedPrice(slug) ??
      getYantraFixedPrice(slug) ??
      getGemstoneFixedPrice(slug) ??
      PUJA_PRICE_OVERRIDES[slug] ??
      null
    if (fixed == null) return item
    return {
      ...item,
      price: fixed,
      priceLabel: fixed.toLocaleString('en-IN'),
      priceMin: fixed,
      priceMax: fixed,
    }
  })
}

function safeSlug(slug = '') {
  return String(slug || '').replace(/^\//, '').replace(/[\\/]+/g, '__')
}

async function readJsonResponse(res, label = 'Response') {
  const text = await res.text()
  const trimmed = String(text || '').trim()
  // SPA fallback HTML (Vercel rewrite) must never be treated as catalogue JSON
  if (!trimmed || trimmed.startsWith('<')) {
    const err = new Error(`${label} not found`)
    err.status = res.status || 404
    throw err
  }
  try {
    return JSON.parse(trimmed)
  } catch {
    const err = new Error(`${label} not found`)
    err.status = res.status || 404
    throw err
  }
}

function applyFilters(products = [], filters = {}) {
  let list = [...products]
  const minPrice = Number(filters.minPrice)
  const maxPrice = Number(filters.maxPrice)
  if (Number.isFinite(minPrice) && filters.minPrice !== '') {
    list = list.filter(p => Number(p.price) >= minPrice)
  }
  if (Number.isFinite(maxPrice) && filters.maxPrice !== '') {
    list = list.filter(p => Number(p.price) <= maxPrice)
  }
  const beadMin = Number(filters.beadMin)
  const beadMax = Number(filters.beadMax)
  if (Number.isFinite(beadMin) && filters.beadMin !== '') {
    list = list.filter(p => Number.parseFloat(p.beadSize) >= beadMin)
  }
  if (Number.isFinite(beadMax) && filters.beadMax !== '') {
    list = list.filter(p => Number.parseFloat(p.beadSize) <= beadMax)
  }
  if (filters.sizeGrade) {
    const grade = String(filters.sizeGrade).toLowerCase()
    list = list.filter(p => String(p.grade || '').toLowerCase() === grade)
  }
  if (filters.sortBy === 'price-asc') {
    list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))
  } else if (filters.sortBy === 'price-desc') {
    list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
  } else if (filters.sortBy === 'name-asc') {
    list.sort((a, b) => String(a.name).localeCompare(String(b.name)))
  }
  return list
}

async function fetchStaticPageBundle(slugValue = '', pageNo = 1, filters = {}) {
  const slug = String(slugValue || '').replace(/^\//, '')
  const res = await fetch(`/data/pages/${safeSlug(slug)}.json`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error('Page not found')
  const bundle = await readJsonResponse(res, 'Page')
  const mainprodtype = Number(bundle.page?.mainprodtype || bundle.category?.mainprodtype || 5)
  let children = mapPujaSectionImages(
    mapGemstoneSectionImages(
      mapYantraSectionImages(
        mapRudrakshaSectionImages(
          filterCatalogChildren(
            bundle.page?.children || bundle.category?.children || [],
            slug,
            mainprodtype
          ),
          slug,
        ),
        slug,
      ),
      slug,
    ),
    slug,
  )
  children = mapBrassIdolSectionImages(children, slug)
  children = mapIdolsHomeSectionImages(children, slug)
  children = mapJavaRudrakshaChildImages(children, slug)
  let products = applyFixedCataloguePrices(
    filterCatalogProducts(bundle.page?.products || [], slug, mainprodtype),
  )
  children = applyFixedCataloguePrices(children)
  // Brass Idols etc.: prefer pre-flattened products on the shard; hide sub-category cards.
  if (FLATTEN_IDOL_TO_PRODUCTS_SLUGS.has(slug)) {
    children = []
    if (bundle.page) bundle.page.mode = 'products'
  }
  const all = applyFilters(products, filters)
  const size = 12
  const page = Math.max(1, Number(pageNo) || 1)
  const start = (page - 1) * size
  const bannerOverride = getCategoryBannerOverride(slug)
  const intro = bundle.page?.intro
    ? {
        ...bundle.page.intro,
        ...(bannerOverride ? { bannerImage: bannerOverride, image: bannerOverride } : {}),
      }
    : bundle.page?.intro
  return {
    page: {
      ...bundle.page,
      intro,
      mode: FLATTEN_IDOL_TO_PRODUCTS_SLUGS.has(slug) ? 'products' : bundle.page?.mode,
      children,
      products: all.slice(start, start + size),
      total: all.length,
      pageNo: page,
      pageSize: size,
      hasMore: start + size < all.length,
    },
    category: bundle.category
      ? {
          ...bundle.category,
          children: FLATTEN_IDOL_TO_PRODUCTS_SLUGS.has(slug)
            ? []
            : filterCatalogChildren(bundle.category.children || [], slug, mainprodtype),
        }
      : null,
  }
}

export async function fetchPageBundle(slugValue = '', pageNo = 1, filters = {}) {
  return fetchStaticPageBundle(slugValue, pageNo, filters)
}

async function fetchStaticProduct(slug) {
  const res = await fetch(`/data/product-details/${safeSlug(slug)}.json`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) return null
  try {
    const data = await readJsonResponse(res, 'Product')
    if (!data?.raw) return null
    return { info: data.info, raw: data.raw, synthesized: false }
  } catch {
    return null
  }
}

/** Always-available PDP payload for the curated puja catalogue. */
function curatedPujaFallbackBundle(slug) {
  const p = CURATED_PUJA_BY_SLUG[slug]
  if (!p) return null
  const price = PUJA_PRICE_OVERRIDES[slug] ?? 5100
  const code = `PUJA${String(p.n).padStart(2, '0')}`
  return {
    info: { level: 4, mainprodtype: 1, slug_value: slug, product_list: false },
    raw: {
      slug_value: slug,
      mainprodtype: 1,
      level: 4,
      name: p.name,
      product_name: p.name,
      mainheadingtext: p.name,
      product_code: code,
      display_price: String(price),
      selling_price: String(price),
      image_url: [{ path: p.img, img_alt_text: p.name, alt_text: p.name }],
      short_description: `<p>${p.name} is performed by our experienced Vedic pandits with complete rituals, as per shastra.</p>`,
      long_description:
        `<p><strong>${p.name}</strong> is performed by our experienced Vedic pandits with complete ` +
        `rituals and mantra recitation, on your behalf, with your name and gotra in the sankalp.</p>` +
        `<p>After you place the order our team will contact you to confirm the date, muhurat and sankalp details.</p>`,
      meta_title: `${p.name} | Gems & Jewels`,
      meta_description: `Book ${p.name} online with Gems & Jewels. Performed by experienced Vedic pandits.`,
      variant_status: false,
      product_variant_data: [],
      related_products: [],
      out_of_stock: false,
      infinite_stock_status: true,
      main_category_name: 'Pujas',
      main_category_slug: 'pujas',
    },
    synthesized: true,
  }
}

function overlayCuratedPuja(base, slug) {
  const p = CURATED_PUJA_BY_SLUG[slug]
  if (!p || !base?.raw) return curatedPujaFallbackBundle(slug)
  const price = PUJA_PRICE_OVERRIDES[slug]
  const raw = { ...base.raw }
  raw.slug_value = slug
  raw.mainprodtype = 1
  raw.level = 4
  raw.name = p.name
  raw.product_name = p.name
  raw.mainheadingtext = p.name
  raw.product_code = `PUJA${String(p.n).padStart(2, '0')}`
  raw.image_url = [{ path: p.img, img_alt_text: p.name, alt_text: p.name }]
  raw.meta_title = `${p.name} | Gems & Jewels`
  raw.meta_description = `Book ${p.name} online with Gems & Jewels.`
  raw.related_products = []
  if (price != null) {
    raw.display_price = String(price)
    raw.selling_price = String(price)
  }
  return {
    info: { level: 4, mainprodtype: 1, slug_value: slug, product_list: false },
    raw,
    synthesized: true,
  }
}

export async function fetchProductBundle(slugValue = '') {
  const slug = String(slugValue || '').replace(/^\//, '')
  const staticHit = await fetchStaticProduct(slug)
  if (staticHit) return staticHit

  // Curated pujas must never 404 — reuse donor shard or in-app fallback.
  const curated = CURATED_PUJA_BY_SLUG[slug]
  if (curated) {
    const donor = curated.source || curated.fallback
    if (donor && donor !== slug) {
      const donorHit = await fetchStaticProduct(donor)
      if (donorHit) return overlayCuratedPuja(donorHit, slug)
    }
    return curatedPujaFallbackBundle(slug)
  }

  throw new Error('Product not found')
}

export async function fetchSlugInfo(slugValue = '') {
  const slug = String(slugValue || '').replace(/^\//, '')
  if (slug.startsWith('buy/')) {
    const product = await fetchProductBundle(slug)
    return product?.info || null
  }
  const bundle = await fetchStaticPageBundle(slug, 1, {})
  return {
    mainprodtype: bundle.page?.mainprodtype || 5,
    level: bundle.page?.level || 2,
    product_list: bundle.page?.mode === 'products',
    slug_value: slug,
  }
}
