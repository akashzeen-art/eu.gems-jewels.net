const ORDERS_KEY = 'rudra-tattva-orders'
const ONDEMAND_KEY = 'rudra-tattva-ondemand'

function safeParseList(raw) {
  try {
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function normalizeMobile(value) {
  return String(value || '').replace(/\D/g, '')
}

export function readLocalOrders() {
  if (typeof localStorage === 'undefined') return []
  return safeParseList(localStorage.getItem(ORDERS_KEY))
}

export function readOnDemandRequests() {
  if (typeof localStorage === 'undefined') return []
  return safeParseList(localStorage.getItem(ONDEMAND_KEY))
}

/** Combined order + on-demand history, newest first. Optionally filter by mobile. */
export function readUserHistory(mobile = '') {
  const needle = normalizeMobile(mobile)
  const matchMobile = (entry) => {
    if (!needle) return true
    const entryMobile = normalizeMobile(entry?.mobile)
    if (!entryMobile) return true
    return entryMobile === needle || entryMobile.endsWith(needle) || needle.endsWith(entryMobile)
  }

  const orders = readLocalOrders()
    .filter(matchMobile)
    .map((o) => ({
      id: o.id,
      type: 'order',
      createdAt: o.createdAt,
      title: o.productName || 'Order',
      amountLabel: o.displayAmount || (o.amount != null ? `€${Number(o.amount).toLocaleString('en-IE')}` : ''),
      status: o.status || 'saved',
      mobile: o.mobile || '',
      addressSummary: formatHistoryAddress(o.shipping),
    }))

  const requests = readOnDemandRequests()
    .filter(matchMobile)
    .map((r) => ({
      id: r.id,
      type: 'ondemand',
      createdAt: r.createdAt,
      title: r.productName || 'On-demand request',
      amountLabel: (r.amountEur ?? r.amountUsd)
        ? `€${Number(r.amountEur ?? r.amountUsd).toLocaleString('en-IE')}`
        : '',
      status: r.status || 'requested',
      mobile: r.mobile || '',
      addressSummary: formatHistoryAddress(r),
    }))

  return [...orders, ...requests].sort((a, b) => {
    const ta = Date.parse(a.createdAt || '') || 0
    const tb = Date.parse(b.createdAt || '') || 0
    return tb - ta
  })
}

export function formatHistoryAddress(addr) {
  if (!addr || typeof addr !== 'object') return ''
  return [addr.address, addr.city, addr.state, addr.pincode || addr.postal]
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .join(', ')
}

export function formatHistoryDate(iso) {
  const t = Date.parse(iso || '')
  if (!Number.isFinite(t)) return ''
  try {
    return new Date(t).toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

/** Latest on-demand request (for prefilling the form). */
export function readLastOnDemandRequest() {
  const list = readOnDemandRequests()
  return list[0] || null
}
