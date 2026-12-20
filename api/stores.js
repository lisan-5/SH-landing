// Only expose the fields needed for a direct link, never the upstream response.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') return res.status(405).json({});
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 3 || q.length > 90 || !/[\p{L}\p{N}]{3}/u.test(q) || /[%_*\\]/.test(q))
    return res.status(400).json({ storeData: [] });
  const u = new URL('https://app.spirithero.com/process-on-request.php');
  u.search = new URLSearchParams({ stkn: '', rfor: 'search_collection', search: q });
  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(6500) });
    if (!r.ok) throw Error();
    const { storeData } = await r.json();
    const matches = [];
    for (const item of storeData || []) {
      if (
        typeof item?.store_name === 'string' &&
        /^[a-z0-9-]+$/i.test(item.shop_collection_handle || '')
      )
        matches.push({
          store_name: item.store_name,
          shop_collection_handle: item.shop_collection_handle,
        });
      if (matches.length === 5) break;
    }
    return res.status(200).json({ storeData: matches });
  } catch {
    return res.status(502).json({});
  }
};
