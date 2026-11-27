// Doorbuster Board — Black Friday Deal Finder 2026.
// A tiny hash-routed app over the static dataset in data.js. No network, no storage:
// filters live in memory, every deal links out to its store.

import { DEALS, STORES, CATEGORIES, CHECKED_ON, discountPct, saved } from './data.js';

const app = document.getElementById('app');
document.getElementById('checked-on').textContent = CHECKED_ON;

const money = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const byId = new Map(DEALS.map((d) => [d.id, d]));
const storeNames = [...new Set(DEALS.map((d) => d.store))].sort();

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
  const mono = d.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return `
  <article class="card">
    <div class="ribbon">-${pct}%</div>
    <div class="card-tile">
      <span class="tile-cat">${esc(d.cat)}</span>
      <span class="tile-mono" aria-hidden="true">${esc(mono)}</span>
    </div>
    <div class="card-body">
      <div class="card-store">${esc(d.store)} &middot; ends ${esc(d.ends)}</div>
      <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
      <div class="price-row">
        <span class="price-tag">${money(d.sale)}</span>
        <span class="price-usual">${money(d.usual)}</span>
        <span class="price-save">save ${money(saved(d))}</span>
      </div>
      <div class="card-meta">checked ${CHECKED_ON}</div>
      <div class="card-actions">
        <a class="btn solid" href="${d.url}" target="_blank" rel="noopener">View at ${esc(d.store)}</a>
        <a class="btn" href="#/deal/${d.id}">Details</a>
      </div>
    </div>
  </article>`;
}

function statsRow() {
  const totalSaved = DEALS.reduce((s, d) => s + saved(d), 0);
  const avgPct = Math.round(DEALS.reduce((s, d) => s + discountPct(d), 0) / DEALS.length);
  const best = Math.max(...DEALS.map(discountPct));
  return `
  <div class="stats">
    <div class="stat"><div class="num">${DEALS.length}</div><div class="lbl">Real deals tracked</div></div>
    <div class="stat"><div class="num">${storeNames.length}</div><div class="lbl">Stores checked</div></div>
    <div class="stat"><div class="num">${avgPct}%</div><div class="lbl">Average discount</div></div>
    <div class="stat"><div class="num">${money(totalSaved)}</div><div class="lbl">Saved if you bought it all</div></div>
  </div>
  <p class="result-count">Steepest single drop on the board: <b>-${best}%</b> &middot; every price checked <b>${CHECKED_ON}</b></p>`;
}

// ---------- home ----------

const filters = { q: '', store: 'all', cat: 'all', minPct: 0, maxPrice: 2600, sort: 'pct' };

function applyFilters() {
  const q = filters.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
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
    <h1>Real Black Friday deals.<br><span class="hl">Checked today.</span></h1>
    <p class="lede">${DEALS.length} live Black Friday 2026 offers across ${storeNames.length} stores — each one found and price-checked on ${CHECKED_ON}, with the sale price, the usual price, the store link and the day the offer ends. No filler, no expired doorbusters.</p>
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
    count.innerHTML = `Showing <b>${list.length}</b> of ${DEALS.length} deals`;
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

function verdictFor(d) {
  const pct = discountPct(d);
  if (pct >= 55) return `<b>Doorbuster-grade.</b> At ${pct}% off, this is the kind of cut that sells out first — if you want it, do not wait for Cyber Monday.`;
  if (pct >= 40) return `<b>Strong deal.</b> ${pct}% off a current product is well past the usual 15-25% holiday noise. Worth acting on during Black Friday week.`;
  if (pct >= 25) return `<b>Solid deal.</b> ${pct}% off is a real saving on a current model, not a clearance trick. Compare the exact configuration before ordering.`;
  return `<b>Modest cut.</b> ${pct}% off is honest but not huge — the value here is the product itself, not the markdown. Buy it if you need it, skip it if you do not.`;
}

function dealView(id) {
  const d = byId.get(id);
  if (!d) {
    app.innerHTML = '<div class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></div>';
    return;
  }
  const pct = discountPct(d);
  const storeInfo = STORES.find((s) => s.name === d.store);
  const related = DEALS.filter((x) => x.cat === d.cat && x.id !== d.id).slice(0, 3);
  app.innerHTML = `
  <p class="crumbs"><a href="#/">All deals</a> / ${esc(d.cat)} / ${esc(d.store)}</p>
  <div class="detail">
    <div>
      <div class="card-store">${esc(d.cat)} &middot; ${esc(d.store)} &middot; offer ends ${esc(d.ends)}</div>
      <h1>${esc(d.name)}</h1>
      <p class="blurb">${esc(d.blurb)}</p>
      <div class="verdict">${verdictFor(d)}</div>
      <table class="kv">
        <tr><th>Sale price</th><td>${money(d.sale)}</td></tr>
        <tr><th>Usual price</th><td>${money(d.usual)}</td></tr>
        <tr><th>You save</th><td>${money(saved(d))} (${pct}% off)</td></tr>
        <tr><th>Store</th><td>${esc(d.store)}</td></tr>
        <tr><th>Offer ends</th><td>${esc(d.ends)}, 2026</td></tr>
        <tr><th>Price checked</th><td>${CHECKED_ON}</td></tr>
        ${storeInfo ? `<tr><th>Store sale window</th><td>${esc(storeInfo.window)}</td></tr>` : ''}
      </table>
      <div class="taglist">${d.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}</div>
      ${related.length ? `<h2 class="section">More in ${esc(d.cat)}</h2><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${related.map(card).join('')}</div>` : ''}
    </div>
    <aside class="buybox">
      <div class="card-store">Black Friday price</div>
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
      <p class="card-meta">Checked ${CHECKED_ON}. Prices can change or sell out — confirm at the store. Ends ${esc(d.ends)}.</p>
    </aside>
  </div>`;
}

// ---------- biggest drops ----------

function topView() {
  const ranked = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a));
  const rows = ranked
    .map(
      (d, i) => `<tr>
        <td class="rank-no">${i + 1}</td>
        <td><a href="#/deal/${d.id}">${esc(d.name)}</a><br><span class="card-meta">${esc(d.store)} &middot; ${esc(d.cat)} &middot; ends ${esc(d.ends)}</span></td>
        <td class="num">${money(d.sale)}</td>
        <td class="num" style="color:var(--ink-dim);text-decoration:line-through">${money(d.usual)}</td>
        <td class="num" style="color:var(--good);font-weight:700">${money(saved(d))}</td>
        <td class="num"><span class="pct-badge">-${discountPct(d)}%</span></td>
      </tr>`,
    )
    .join('');
  app.innerHTML = `
  <section class="hero">
    <h1>Biggest <span class="hl">drops</span></h1>
    <p class="lede">Every deal on the board, ranked by percentage off the usual price. Percentage is not everything — a 60% cut on a $60 streamer saves less than 25% off a $1,300 laptop — so the dollars saved ride along in the table.</p>
  </section>
  <table class="board">
    <thead><tr><th>#</th><th>Deal</th><th class="num">Sale</th><th class="num">Usual</th><th class="num">Saved</th><th class="num">Off</th></tr></thead>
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
    <div class="callout"><b>How this board was built:</b> an AI agent read retailer product pages and same-week deal roundups on ${CHECKED_ON}, kept only offers with a real store link, a sale price and a usual price, and threw out anything it could not verify. Apple runs no price cuts of its own — its event gives a gift card instead — so Apple gear here comes from Best Buy, Amazon, Target and Walmart.</div>
    <p>And if nothing on the board solves a problem you actually have? Keep your money. There will be another sale.</p>
  </div>`;
}

// ---------- router ----------

function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\//, '').split('/');
  window.scrollTo(0, 0);
  if (parts[0] === 'deal' && parts[1]) return dealView(parts[1]);
  if (parts[0] === 'top') return topView();
  if (parts[0] === 'stores') return storesView();
  if (parts[0] === 'store' && parts[1]) return storeView(decodeURIComponent(parts[1]));
  if (parts[0] === 'guide') return guideView();
  return homeView();
}

window.addEventListener('hashchange', route);
route();
