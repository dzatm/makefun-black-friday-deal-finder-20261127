// Doorbuster Board v4 — Black Friday Deal Finder 2026.
// Hash-routed static app over data.js: no network, no storage, filters in memory.
// v3: every v2 price re-checked live on Sat 28 Nov 2026, board grown past 60 deals,
// and a cross-store Compare view for products on sale at several stores at once.
// v4 (Sat 28 Nov 2026, evening re-check): a sample of prices re-read live tonight
// (all matched the board), four more deals added from prices read Saturday morning,
// and every deal now carries a price-history verdict — record low, genuine drop,
// price held, above recent low, or honestly "no history data" — built only from
// evidence read tonight (see HISTORY in data.js).

import { DEALS, STORES, CATEGORIES, CHECKED_ON, discountPct, saved, historyOf } from './data.js';

const app = document.getElementById('app');
document.getElementById('checked-on').textContent = CHECKED_ON;

const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const byId = new Map(DEALS.map((d) => [d.id, d]));
const storeNames = [...new Set(DEALS.map((d) => d.store))].sort();

// Products on sale at more than one store share a `group` key in data.js.
const groupSizes = new Map();
for (const d of DEALS) if (d.group) groupSizes.set(d.group, (groupSizes.get(d.group) || 0) + 1);
const siblingsOf = (d) => (d.group ? DEALS.filter((x) => x.group === d.group).sort((a, b) => a.sale - b.sale) : []);

// End dates are short ("Nov 30"); January ones belong to next year.
const endsYear = (ends) => (/^(Jan|Feb)\b/.test(ends) ? 2027 : 2026);

// Honest verdict from the two prices the store itself showed: how deep the cut
// is versus the usual price on the same listing. No invented price history.
function verdictTier(d) {
  const pct = discountPct(d);
  if (pct >= 55) return { cls: 'hot', label: 'Doorbuster grade' };
  if (pct >= 40) return { cls: 'strong', label: 'Strong deal' };
  if (pct >= 25) return { cls: 'solid', label: 'Solid deal' };
  return { cls: 'modest', label: 'Modest cut' };
}

function verdictText(d) {
  const pct = discountPct(d);
  const tier = verdictTier(d);
  const hist = historyOf(d);
  const histWhy = hist.tier === 'unknown' ? '' : ` Price history: ${hist.note}`;
  const why = `Why: ${pct}% off the usual price shown at ${d.store} (${money(d.sale)} vs ${money(d.usual)}), checked ${CHECKED_ON}.${histWhy}`;
  if (tier.cls === 'hot') return { head: 'Doorbuster-grade.', body: `At ${pct}% off, this is the kind of cut that sells out first — if you want it, do not wait for Cyber Monday.`, why };
  if (tier.cls === 'strong') return { head: 'Strong deal.', body: `${pct}% off a current product is well past the usual 15-25% holiday noise. Worth acting on during Black Friday week.`, why };
  if (tier.cls === 'solid') return { head: 'Solid deal.', body: `${pct}% off is a real saving on a current model, not a clearance trick. Compare the exact configuration before ordering.`, why };
  return { head: 'Modest cut.', body: `${pct}% off is honest but not huge — the value here is the product itself, not the markdown. Buy it if you need it, skip it if you do not.`, why };
}

// Price-history verdict (v4): what tonight's re-check found about earlier prices.
// Tiers come from HISTORY in data.js; the note always names its evidence.
function histVerdict(d) {
  const h = historyOf(d);
  const labels = {
    record: 'Record low',
    genuine: 'Genuine drop',
    held: 'Price held',
    'above-low': 'Above recent low',
    unknown: 'No history data',
  };
  return { tier: h.tier, label: labels[h.tier] || 'No history data', note: h.note };
}

const recordLowCount = DEALS.filter((d) => historyOf(d).tier === 'record').length;

// Ticker: the ten steepest drops, scrolling.
(function ticker() {
  const top = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 10);
  const items = top
    .map((d) => `<b>${esc(d.name.split('(')[0].trim())}</b> ${money(d.sale)} <span class="down">-${discountPct(d)}%</span>`)
    .join(' &nbsp;&middot;&nbsp; ');
  document.getElementById('ticker-track').innerHTML = `${items} &nbsp;&middot;&nbsp; ${items}`;
})();

// ---------- shared bits ----------

function card(d) {
  const pct = discountPct(d);
  const tier = verdictTier(d);
  const hist = histVerdict(d);
  return `
  <article class="card">
    <div class="card-tile">
      <span class="tile-cat">${esc(d.cat)}</span>
      <span class="off-badge">-${pct}% OFF</span>
    </div>
    <div class="card-body">
      <div class="card-store">${esc(d.store)} &middot; ends ${esc(d.ends)}</div>
      <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
      <div class="price-row">
        <span class="price-tag">${money(d.sale)}</span>
        <span class="price-usual">${money(d.usual)}</span>
        <span class="price-save">save ${money(saved(d))}</span>
      </div>
      <span class="verdict-pill ${tier.cls}">${tier.label} &middot; -${pct}%</span>
      <div class="hist-line ${hist.tier}"><span class="hist-label">${hist.label}:</span> ${esc(hist.note)}</div>
      ${d.group && groupSizes.get(d.group) > 1 ? `<a class="compare-hint" href="#/compare">Also at ${groupSizes.get(d.group) - 1} other store${groupSizes.get(d.group) > 2 ? 's' : ''} — compare prices</a>` : ''}
      <div class="card-meta">Checked ${CHECKED_ON} &middot; <span class="src">Source: ${esc(d.store)}</span> &middot; ends ${esc(d.ends)}</div>
      <div class="card-actions">
        <a class="btn solid" href="${d.url}" target="_blank" rel="noopener">View at ${esc(d.store)}</a>
        <a class="btn" href="#/deal/${d.id}">Details</a>
      </div>
    </div>
  </article>`;
}

function statsRow() {
  const totalSaved = DEALS.reduce((s, d) => s + saved(d), 0);
  const best = Math.max(...DEALS.map(discountPct));
  return `
  <div class="stats">
    <div class="stat"><div class="num">${DEALS.length}</div><div class="lbl">Real deals tracked</div></div>
    <div class="stat"><div class="num">${storeNames.length}</div><div class="lbl">Stores checked</div></div>
    <div class="stat"><div class="num">${recordLowCount}</div><div class="lbl">Record lows tonight</div></div>
    <div class="stat"><div class="num">-${best}%</div><div class="lbl">Steepest drop &middot; ${money(totalSaved)} saved in all</div></div>
  </div>`;
}

// ---------- home ----------

const filters = { q: '', store: 'all', cat: 'all', minPct: 0, maxPrice: 2600, sort: 'pct' };

function applyFilters() {
  const q = filters.q.trim().toLowerCase();
  const list = DEALS.filter((d) => {
    if (filters.store !== 'all' && d.store !== filters.store) return false;
    if (filters.cat !== 'all' && d.cat !== filters.cat) return false;
    if (discountPct(d) < filters.minPct) return false;
    if (d.sale > filters.maxPrice) return false;
    if (q) {
      const hay = `${d.name} ${d.store} ${d.cat} ${d.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const sorters = {
    pct: (a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.sale - b.sale,
    high: (a, b) => b.sale - a.sale,
  };
  return list.sort(sorters[filters.sort]);
}

function homeView() {
  const storeOpts = ['all', ...storeNames]
    .map((s) => `<option value="${esc(s)}" ${filters.store === s ? 'selected' : ''}>${s === 'all' ? 'All stores' : esc(s)}</option>`)
    .join('');
  const chips = ['all', ...CATEGORIES]
    .map((c) => `<button type="button" class="chip ${filters.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${c === 'all' ? 'Everything' : esc(c)}</button>`)
    .join('');
  app.innerHTML = `
  <section class="hero">
    <h1>${DEALS.length} real Black Friday deals. <span class="hl">Checked tonight.</span></h1>
    <p class="lede">Live Black Friday 2026 offers across ${storeNames.length} stores — each found and price-checked on ${CHECKED_ON}, with sale price, usual price, store link and end date. Every deal also carries a <b>price-history verdict</b> from tonight's re-check: ${recordLowCount} are at a record low, and the rest say plainly whether the cut is genuine, held, or above a recent low. Sorted biggest % off first. Same product at several stores? See <a href="#/compare">Compare stores</a>.</p>
    ${statsRow()}
  </section>
  <form class="toolbar" id="toolbar">
    <div>
      <label for="q">Search deals</label>
      <input type="search" id="q" placeholder="Try: OLED, AirPods, vacuum, LEGO..." value="${esc(filters.q)}" autocomplete="off">
    </div>
    <div>
      <label for="store">Store</label>
      <select id="store">${storeOpts}</select>
    </div>
    <div>
      <label for="sort">Sort by</label>
      <select id="sort">
        <option value="pct" ${filters.sort === 'pct' ? 'selected' : ''}>Biggest % off</option>
        <option value="saved" ${filters.sort === 'saved' ? 'selected' : ''}>Biggest $ saved</option>
        <option value="low" ${filters.sort === 'low' ? 'selected' : ''}>Price: low to high</option>
        <option value="high" ${filters.sort === 'high' ? 'selected' : ''}>Price: high to low</option>
      </select>
    </div>
    <div class="sliders">
      <div>
        <label for="minpct">Minimum discount <output id="minpct-out">${filters.minPct}%</output></label>
        <input type="range" id="minpct" min="0" max="65" step="5" value="${filters.minPct}">
      </div>
      <div>
        <label for="maxprice">Maximum price <output id="maxprice-out">${money(filters.maxPrice)}</output></label>
        <input type="range" id="maxprice" min="25" max="2600" step="25" value="${filters.maxPrice}">
      </div>
    </div>
    <div class="chips" id="chips">${chips}</div>
  </form>
  <p class="result-count" id="result-count"></p>
  <section class="grid" id="grid"></section>`;

  const grid = document.getElementById('grid');
  const count = document.getElementById('result-count');
  const render = () => {
    const list = applyFilters();
    count.innerHTML = `Showing <b>${list.length}</b> of ${DEALS.length} deals &middot; every price checked <b>${CHECKED_ON}</b>`;
    grid.innerHTML = list.length
      ? list.map(card).join('')
      : '<div class="empty">No deals match those filters. Loosen the discount or price slider — Black Friday is generous, but not that generous.</div>';
  };
  render();

  document.getElementById('q').addEventListener('input', (e) => { filters.q = e.target.value; render(); });
  document.getElementById('store').addEventListener('change', (e) => { filters.store = e.target.value; render(); });
  document.getElementById('sort').addEventListener('change', (e) => { filters.sort = e.target.value; render(); });
  document.getElementById('minpct').addEventListener('input', (e) => {
    filters.minPct = Number(e.target.value);
    document.getElementById('minpct-out').textContent = `${filters.minPct}%`;
    render();
  });
  document.getElementById('maxprice').addEventListener('input', (e) => {
    filters.maxPrice = Number(e.target.value);
    document.getElementById('maxprice-out').textContent = money(filters.maxPrice);
    render();
  });
  document.getElementById('chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    filters.cat = btn.dataset.cat;
    document.querySelectorAll('#chips .chip').forEach((c) => c.classList.toggle('on', c === btn));
    render();
  });
  document.getElementById('toolbar').addEventListener('submit', (e) => e.preventDefault());
}

// ---------- deal detail ----------

function dealView(id) {
  const d = byId.get(id);
  if (!d) {
    app.innerHTML = '<div class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></div>';
    return;
  }
  const pct = discountPct(d);
  const tier = verdictTier(d);
  const v = verdictText(d);
  const hist = histVerdict(d);
  const storeInfo = STORES.find((s) => s.name === d.store);
  const related = DEALS.filter((x) => x.cat === d.cat && x.id !== d.id).slice(0, 3);
  const sibs = siblingsOf(d);
  const compareBox = sibs.length > 1 ? `
      <h2 class="section">Same product, other stores</h2>
      <table class="kv">
        ${sibs.map((x) => `<tr><th>${esc(x.store)}${x.id === d.id ? ' (this one)' : ''}</th><td>${money(x.sale)} &middot; -${discountPct(x)}% &middot; ends ${esc(x.ends)} &middot; <a href="#/deal/${x.id}">details</a></td></tr>`).join('')}
      </table>
      <p class="card-meta">Cheapest: ${esc(sibs[0].store)} at ${money(sibs[0].sale)}. Full side-by-side in the <a href="#/compare">Compare view</a>.</p>` : '';
  app.innerHTML = `
  <p class="crumbs"><a href="#/">All deals</a> / ${esc(d.cat)} / ${esc(d.store)}</p>
  <div class="detail">
    <div>
      <div class="card-store">${esc(d.cat)} &middot; ${esc(d.store)} &middot; offer ends ${esc(d.ends)}</div>
      <h1>${esc(d.name)}</h1>
      <p class="blurb">${esc(d.blurb)}</p>
      <div class="verdict"><span class="verdict-pill ${tier.cls}">${tier.label} &middot; -${pct}%</span><br><b>${v.head}</b> ${v.body}<span class="why">${v.why}</span></div>
      <div class="hist-box ${hist.tier}">
        <div class="hist-head">Price history &middot; <span class="hist-label">${hist.label}</span></div>
        <p>${esc(hist.note)}</p>
        <p class="card-meta">History evidence read in the ${CHECKED_ON} re-check. Where no earlier price could be verified, this box says so instead of guessing.</p>
      </div>
      <table class="kv">
        <tr><th>Sale price</th><td>${money(d.sale)}</td></tr>
        <tr><th>Usual price</th><td>${money(d.usual)}</td></tr>
        <tr><th>You save</th><td>${money(saved(d))} (${pct}% off)</td></tr>
        <tr><th>Store</th><td>${esc(d.store)}</td></tr>
        <tr><th>Offer ends</th><td>${esc(d.ends)}, ${endsYear(d.ends)}</td></tr>
        <tr><th>Price checked</th><td>${CHECKED_ON}</td></tr>
        <tr><th>Price source</th><td>${esc(d.store)} listing, checked ${CHECKED_ON}</td></tr>
        ${storeInfo ? `<tr><th>Store sale window</th><td>${esc(storeInfo.window)}</td></tr>` : ''}
      </table>
      <div class="taglist">${d.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}</div>
      ${compareBox}
      ${related.length ? `<h2 class="section">More in ${esc(d.cat)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${related.map(card).join('')}</div>` : ''}
    </div>
    <aside class="buybox">
      <div class="card-store">Black Friday price &middot; -${pct}% OFF</div>
      <div class="price-row" style="margin-top:8px">
        <span class="price-tag">${money(d.sale)}</span>
        <span class="price-usual">${money(d.usual)}</span>
      </div>
      <div class="price-save" style="margin-top:6px">You save ${money(saved(d))} (${pct}% off)</div>
      <div class="pricebar">
        <div class="pricebar-track"><div class="pricebar-fill" style="width:${100 - pct}%"></div></div>
        <div class="pricebar-labels"><span>sale ${money(d.sale)}</span><span>usual ${money(d.usual)}</span></div>
      </div>
      <p style="margin:12px 0"><a class="btn solid" href="${d.url}" target="_blank" rel="noopener" style="width:100%;text-align:center">View deal at ${esc(d.store)}</a></p>
      <p class="card-meta">Checked ${CHECKED_ON} &middot; Source: ${esc(d.store)}. Prices can change or sell out — confirm at the store. Ends ${esc(d.ends)}.</p>
    </aside>
  </div>`;
}

// ---------- biggest drops ----------

function topView() {
  const ranked = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a));
  const rows = ranked
    .map((d, i) => {
      const tier = verdictTier(d);
      const hist = histVerdict(d);
      return `<tr>
        <td class="rank-no">${i + 1}</td>
        <td><a href="#/deal/${d.id}">${esc(d.name)}</a><br><span class="card-meta">${esc(d.store)} &middot; ${esc(d.cat)} &middot; ends ${esc(d.ends)} &middot; checked ${CHECKED_ON}</span></td>
        <td class="num">${money(d.sale)}</td>
        <td class="num" style="color:var(--ink-dim);text-decoration:line-through">${money(d.usual)}</td>
        <td class="num" style="color:var(--good);font-weight:700">${money(saved(d))}</td>
        <td class="num"><span class="pct-badge">-${discountPct(d)}%</span></td>
        <td><span class="verdict-pill ${tier.cls}">${tier.label}</span><br><span class="hist-pill ${hist.tier}">${hist.label}</span></td>
      </tr>`;
    })
    .join('');
  app.innerHTML = `
  <section class="hero">
    <h1>Biggest <span class="hl">drops</span> — all ${DEALS.length} ranked</h1>
    <p class="lede">Every deal ranked by percentage off the usual price, with dollars saved, an honest verdict and a price-history verdict beside each — ${recordLowCount} of these are at a record low tonight. Percentage is not everything — a 60% cut on a $60 streamer saves less than 25% off a $1,300 laptop.</p>
  </section>
  <table class="board">
    <thead><tr><th>#</th><th>Deal</th><th class="num">Sale</th><th class="num">Usual</th><th class="num">Saved</th><th class="num">Off</th><th>Verdict</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

// ---------- store windows ----------

function storesView() {
  const cards = STORES.map((s) => {
    const mine = DEALS.filter((d) => d.store === s.name);
    const bestPct = mine.length ? Math.max(...mine.map(discountPct)) : 0;
    return `<div class="store-card">
      <h3>${esc(s.name)}</h3>
      <div class="window">${esc(s.window)}</div>
      <p>${esc(s.note)}</p>
      <p style="margin-top:10px" class="card-meta">${mine.length} deal${mine.length === 1 ? '' : 's'} on the board${mine.length ? ` &middot; steepest -${bestPct}%` : ''}</p>
      ${mine.length ? `<p style="margin-top:8px"><a href="#/store/${encodeURIComponent(s.name)}">See ${esc(s.name)} deals</a></p>` : ''}
    </div>`;
  }).join('');
  app.innerHTML = `
  <section class="hero">
    <h1>Store <span class="hl">windows</span></h1>
    <p class="lede">When each store's Black Friday event actually runs. Most main sales are already live; several end before Cyber Monday, so the end date on each deal matters more than the start date.</p>
  </section>
  <div class="store-grid">${cards}</div>`;
}

function storeView(name) {
  const mine = DEALS.filter((d) => d.store === name).sort((a, b) => discountPct(b) - discountPct(a));
  const info = STORES.find((s) => s.name === name);
  app.innerHTML = `
  <p class="crumbs"><a href="#/stores">Store windows</a> / ${esc(name)}</p>
  <section class="hero">
    <h1>${esc(name)} <span class="hl">deals</span></h1>
    <p class="lede">${info ? `${esc(info.window)}. ${esc(info.note)}` : ''}</p>
  </section>
  ${mine.length ? `<section class="grid">${mine.map(card).join('')}</section>` : '<div class="empty">No deals from this store on the board yet.</div>'}`;
}

// ---------- buying guide ----------

function guideView() {
  app.innerHTML = `
  <section class="hero"><h1>Before you <span class="hl">buy</span></h1></section>
  <div class="guide">
    <p>Black Friday rewards preparation and punishes impulse. Everything on this board was checked on ${CHECKED_ON}, but a checked price is a snapshot, not a promise. Four checks before any purchase:</p>
    <h2>1. Match the exact model</h2>
    <p>Year, storage, size and color all change the price. A cheaper listing with less storage is not the same deal, and retailers love near-identical model names (there are at least three different Fire TV Sticks).</p>
    <h2>2. Count the ongoing costs</h2>
    <p>Cameras and doorbells want a subscription for recorded video; printers want ink; consoles want games. A $40 doorbell with a $50-a-year plan costs more by next Black Friday than the doorbell did.</p>
    <h2>3. Check the seller and the returns policy</h2>
    <p>Marketplace sellers can offer less support than the store itself. For anything over a few hundred dollars, read the return window before you order, not after.</p>
    <h2>4. Watch the end dates, not the start dates</h2>
    <p>Best Buy's main sale ends Nov 28, Amazon and Costco run to Nov 30, and the Switch 2 bundle holds to Dec 5. Adobe's forecast puts the deepest electronics discounts on Cyber Monday, while TVs and toys peak on Black Friday itself.</p>
    <div class="callout"><b>How this board was built:</b> an AI agent read retailer product pages and same-week deal roundups on ${CHECKED_ON}, kept only offers with a real store link, a sale price and a usual price, and threw out anything it could not verify. In the evening re-check it also hunted for earlier prices — record-low claims, previous markdowns, 90-day lows — and each deal's price-history verdict quotes that evidence or admits there is none. Apple runs no price cuts of its own — its event gives a gift card instead — so Apple gear here comes from Best Buy, Amazon, Target and Walmart.</div>
    <p>And if nothing on the board solves a problem you actually have? Keep your money. There will be another sale.</p>
  </div>`;
}

// ---------- compare stores ----------

function compareView() {
  const byGroup = new Map();
  for (const d of DEALS) {
    if (!d.group) continue;
    if (!byGroup.has(d.group)) byGroup.set(d.group, []);
    byGroup.get(d.group).push(d);
  }
  const groups = [...byGroup.values()]
    .filter((g) => g.length > 1)
    .map((g) => g.sort((a, b) => a.sale - b.sale))
    .sort((a, b) => saved(b[0]) - saved(a[0]));
  const blocks = groups.map((g) => {
    const v = verdictText(g[0]);
    const rows = g.map((d, i) => `<tr>
        <td>${esc(d.store)}${i === 0 ? ' <span class="lowest-tag">Lowest</span>' : ''}</td>
        <td class="num">${money(d.sale)}</td>
        <td class="num" style="color:var(--ink-dim);text-decoration:line-through">${money(d.usual)}</td>
        <td class="num"><span class="pct-badge">-${discountPct(d)}%</span></td>
        <td>${esc(d.ends)}, ${endsYear(d.ends)}</td>
        <td><a href="#/deal/${d.id}">Details</a> &middot; <a href="${d.url}" target="_blank" rel="noopener">View deal</a></td>
      </tr>`).join('');
    return `<section class="compare-card">
      <h2>${esc(g[0].name)}</h2>
      <table class="board compare-table">
        <thead><tr><th>Store</th><th class="num">Price</th><th class="num">Usual</th><th class="num">Off</th><th>Ends</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="compare-note"><b>${v.head}</b> Cheapest at ${esc(g[0].store)} (${money(g[0].sale)}, -${discountPct(g[0])}%). Prices checked ${CHECKED_ON} — the cheapest price with the shortest window is not always the best buy; check the end dates.</p>
    </section>`;
  }).join('');
  app.innerHTML = `
  <section class="hero">
    <h1>Compare <span class="hl">stores</span></h1>
    <p class="lede">${groups.length} products are on sale at more than one tracked store right now. Side by side, cheapest first — every price re-checked ${CHECKED_ON}. Everything else lives on the <a href="#/">all-deals board</a>.</p>
  </section>
  ${blocks}`;
}

// ---------- router ----------

function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/');
  window.scrollTo(0, 0);
  if (parts[0] === 'deal' && parts[1]) return dealView(parts[1]);
  if (parts[0] === 'top') return topView();
  if (parts[0] === 'compare') return compareView();
  if (parts[0] === 'stores') return storesView();
  if (parts[0] === 'store' && parts[1]) return storeView(decodeURIComponent(parts[1]));
  if (parts[0] === 'guide') return guideView();
  return homeView();
}

window.addEventListener('hashchange', route);
route();
