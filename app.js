/* ============================================================
   Polis — mock SPA. Hash router + views + interactions.
   ============================================================ */
let STATE = loadState();
const app = document.getElementById("app");
const modalRoot = document.getElementById("modalRoot");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------- router ---------------- */
const routes = [
  [/^\/?$/, () => viewMarketplace()],
  [/^\/offering\/([\w-]+)$/, (m) => viewOffering(m[1])],
  [/^\/issuer\/([\w-]+)$/, (m) => viewIssuer(m[1])],
  [/^\/issue$/, () => viewIssueStudio()],
  [/^\/portfolio$/, () => viewPortfolio()],
  [/^\/dashboard\/([\w-]+)$/, (m) => viewIssuerDashboard(m[1])]
];
function router() {
  const path = (location.hash || "#/").slice(1);
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) { app.innerHTML = fn(m); window.scrollTo(0, 0); syncNav(path); return; }
  }
  app.innerHTML = `<div class="empty"><h2>Not found</h2><p class="muted">No such page.</p><a class="btn btn-primary btn-sm" href="#/">Back to marketplace</a></div>`;
}
function syncNav(path) {
  const map = { market: path === "/" || path === "", issue: path.startsWith("/issue"), portfolio: path.startsWith("/portfolio") };
  document.querySelectorAll("#topnav a").forEach(a => a.classList.toggle("active", !!map[a.dataset.nav]));
  const pill = document.getElementById("kycPill");
  pill.textContent = STATE.kyc.verified ? `✓ ${STATE.kyc.name || "Verified"}` : "Not verified";
  pill.classList.toggle("verified", STATE.kyc.verified);
}
window.addEventListener("hashchange", router);

/* ---------------- shared fragments ---------------- */
function offerCard(o) {
  const iss = getIssuer(o.issuerId);
  const p = pct(o.raised, o.target);
  const lowCoupon = Math.min(...o.maturities.map(m => m.coupon));
  const highCoupon = Math.max(...o.maturities.map(m => m.coupon));
  const couponLabel = lowCoupon === highCoupon ? `${lowCoupon.toFixed(2)}%` : `${lowCoupon.toFixed(2)}–${highCoupon.toFixed(2)}%`;
  const statusChip = o.status === "funded" ? `<span class="chip green">Funded</span>` : `<span class="chip accent">Open</span>`;
  return `<div class="card card-hover offer-card" onclick="go('/offering/${o.id}')">
    <div class="issuer">${esc(iss ? iss.name : o.issuerId)}</div>
    <div class="title">${esc(o.title)}</div>
    <div class="offer-meta">
      <span class="chip purple">${esc(o.kind)}</span>
      <span class="chip">${couponLabel} coupon</span>
      <span class="chip gold">${esc(o.rating)}</span>
      ${statusChip}
    </div>
    <div class="progress-wrap">
      <div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div>
      <div class="progress-label"><span>${fmtMoney(o.raised)} raised</span><span>${p}% of ${fmtMoney(o.target)}</span></div>
    </div>
    <div class="muted" style="font-size:.84rem">Min ${fmtFull(o.minInvestment)} · tax-exempt · matures ${o.maturities.map(m=>m.year).join(", ")}</div>
  </div>`;
}

/* ---------------- view: marketplace ---------------- */
function viewMarketplace() {
  const offs = allOfferings(STATE);
  const open = offs.filter(o => o.status !== "funded");
  const funded = offs.filter(o => o.status === "funded");
  return `
  <div class="hero">
    <span class="tag-bd">Issuer-as-a-service</span>
    <h1 style="margin-top:.8rem">Municipal bonds, issued direct to your residents.</h1>
    <p class="lede">Cut the underwriter, the paying agent, and the back-office faxes. Structure an issuance, publish disclosure, and let citizens invest in their own schools, water, and transit — with programmable, transparent use-of-proceeds.</p>
    <div class="row">
      <a class="btn btn-primary" href="#/issue">Issue a bond →</a>
      <a class="btn btn-ghost" href="#/portfolio">View my portfolio</a>
    </div>
  </div>

  <div class="split">
    <div>
      <div class="section" style="margin-top:0">
        <h2>Open offerings</h2>
        <div class="sub-muted">Live primary-market deals open for investment.</div>
        <div class="grid cols-2">${open.map(offerCard).join("")}</div>
      </div>
      ${funded.length ? `<div class="section"><h2>Recently funded</h2><div class="grid cols-2">${funded.map(offerCard).join("")}</div></div>` : ""}
      <div class="section">
        <h2>Issuers on Polis</h2>
        <div class="grid cols-3">
          ${allIssuers().map(i => `<div class="card card-hover" style="cursor:pointer" onclick="go('/issuer/${i.id}')">
            <div class="row" style="gap:.8rem;align-items:center">
              <div class="issuer-seal" style="width:44px;height:44px;font-size:1.1rem">${esc(i.seal)}</div>
              <div><div style="font-weight:700">${esc(i.short)}</div><div class="faint" style="font-size:.8rem">${esc(i.location)}</div></div>
            </div>
            <div class="muted" style="font-size:.84rem;margin-top:.7rem">${esc(i.type)} · ${esc(i.rating)}</div>
          </div>`).join("")}
        </div>
      </div>
    </div>

    <aside>
      <div class="card">
        <h3 style="margin-bottom:.8rem">📅 Deal calendar</h3>
        ${DEAL_CALENDAR.map(c => `<div class="cal-item"><div class="cal-date">${esc(c.date)}</div><div class="cal-body"><div class="t">${esc(c.t)}</div><div class="d">${esc(c.d)}</div></div></div>`).join("")}
      </div>
      <div class="card" style="margin-top:1.2rem">
        <h3 style="margin-bottom:.5rem">Why direct?</h3>
        <p class="muted" style="font-size:.88rem;line-height:1.5">US issuers pay ~1–2% of principal in issuance costs and an underwriter's discount on top — an estimated <b style="color:var(--ink)">~$4B/yr</b> diverted from infrastructure. Going direct collapses the middle.</p>
      </div>
    </aside>
  </div>`;
}

/* ---------------- view: offering detail ---------------- */
function viewOffering(id) {
  const o = getOffering(STATE, id);
  if (!o) return notFound();
  const iss = getIssuer(o.issuerId);
  const p = pct(o.raised, o.target);
  const isOpen = o.status !== "funded";
  return `
  <div class="back" onclick="history.back()">← Back</div>
  <div class="split">
    <div>
      <div class="page-head">
        <div class="eyebrow">${esc(o.kind)} · ${esc(o.taxStatus)}</div>
        <h1>${esc(o.title)}</h1>
        <p class="lede">${esc(o.purpose)}</p>
        <div class="offer-meta" style="margin-top:1rem">
          <span class="chip gold">${esc(o.rating)} rated</span>
          <span class="chip">Min ${fmtFull(o.minInvestment)}</span>
          <span class="chip ${isOpen ? "accent" : "green"}">${isOpen ? "Open" : "Funded"}</span>
          <span class="chip">Closes ${esc(o.closeDate)}</span>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:.8rem">Maturities</h3>
        <table>
          <thead><tr><th>Maturity</th><th>Coupon</th><th>Price</th><th>Tax-equiv. yield*</th><th></th></tr></thead>
          <tbody>
            ${o.maturities.map(m => `<tr>
              <td class="mono">${m.year}</td>
              <td class="mono">${m.coupon.toFixed(2)}%</td>
              <td class="mono">${m.price.toFixed(2)}</td>
              <td class="mono" style="color:var(--green)">${(m.coupon / (1 - 0.37)).toFixed(2)}%</td>
              <td style="text-align:right">${isOpen ? `<button class="btn btn-ghost btn-sm" onclick="invest('${o.id}',${m.year})">Invest</button>` : `<span class="faint">—</span>`}</td>
            </tr>`).join("")}
          </tbody>
        </table>
        <div class="faint" style="font-size:.76rem;margin-top:.7rem">*Illustrative, assumes a 37% marginal rate. Mock figures.</div>
      </div>

      <div class="section">
        <h2>Use of proceeds</h2>
        <div class="sub-muted">Programmatically enforced — funds can only be disbursed against these categories.</div>
        <div class="card">
          ${o.useOfProceeds.map(u => `<div class="uop-row"><div class="name">${esc(u.name)}</div><div class="bar"><span style="width:${u.pct}%"></span></div><div class="amt">${u.pct}% · ${fmtMoney(o.target * u.pct / 100)}</div></div>`).join("")}
        </div>
      </div>

      <div class="section">
        <h2>Disclosure & documents</h2>
        <div class="sub-muted">BondLink-style document library — official statements, indenture, continuing disclosure.</div>
        <div class="card">
          ${o.docs.map(d => `<div class="doc" onclick="toast('Mock document — ${esc(d.name)}')">
            <div class="ic">${docIcon(d.type)}</div>
            <div><div class="name">${esc(d.name)}</div><div class="sub">${esc(d.type)} · ${esc(d.date)} · ${d.pages} pp</div></div>
            <div class="pill">PDF ↗</div>
          </div>`).join("")}
        </div>
      </div>
    </div>

    <aside>
      <div class="card">
        <div class="progress-wrap">
          <div class="stat"><div class="num accent">${fmtMoney(o.raised)}</div><div class="lbl">raised of ${fmtMoney(o.target)} target</div></div>
          <div class="progress-track" style="margin-top:.8rem"><div class="progress-fill" style="width:${p}%"></div></div>
          <div class="progress-label"><span>${p}% funded</span><span>${o.maturities.length} ${o.maturities.length>1?"tranches":"tranche"}</span></div>
        </div>
        <hr class="sep">
        ${isOpen
          ? `<button class="btn btn-primary btn-block" onclick="invest('${o.id}',${o.maturities[0].year})">Invest now</button>
             <div class="faint" style="font-size:.78rem;margin-top:.7rem;text-align:center">${STATE.kyc.verified ? "You're verified ✓" : "You'll verify (mock KYC) first"}</div>`
          : `<div class="banner ok">This series is fully funded.</div>`}
        <hr class="sep">
        <a class="btn btn-ghost btn-block btn-sm" href="#/dashboard/${o.id}">Issuer dashboard ↗</a>
      </div>

      <div class="card" style="margin-top:1.2rem">
        <div class="row" style="gap:.8rem;align-items:center;cursor:pointer" onclick="go('/issuer/${iss.id}')">
          <div class="issuer-seal" style="width:44px;height:44px;font-size:1.1rem">${esc(iss.seal)}</div>
          <div><div style="font-weight:700">${esc(iss.short)}</div><div class="faint" style="font-size:.8rem">${esc(iss.location)} · ${esc(iss.rating)}</div></div>
        </div>
        <p class="muted" style="font-size:.86rem;margin-top:.8rem;line-height:1.5">${esc(iss.about)}</p>
        <a class="btn btn-ghost btn-block btn-sm" style="margin-top:.8rem" href="#/issuer/${iss.id}">View issuer profile</a>
      </div>
    </aside>
  </div>`;
}

/* ---------------- view: issuer microsite (BondLink-style) ---------------- */
function viewIssuer(id) {
  const iss = getIssuer(id);
  if (!iss) return notFound();
  const offs = allOfferings(STATE).filter(o => o.issuerId === id);
  return `
  <div class="back" onclick="history.back()">← Back</div>
  <div class="issuer-head">
    <div class="issuer-seal">${esc(iss.seal)}</div>
    <div>
      <div class="eyebrow">${esc(iss.type)}</div>
      <h1>${esc(iss.name)}</h1>
      <div class="muted">${esc(iss.location)} · Rated ${esc(iss.rating)}</div>
    </div>
  </div>
  <div class="split">
    <div>
      <div class="card"><p class="lede" style="margin-top:0">${esc(iss.about)}</p></div>
      <div class="section">
        <h2>Offerings</h2>
        ${offs.length ? `<div class="grid cols-2">${offs.map(offerCard).join("")}</div>` : `<div class="card muted">No active offerings.</div>`}
      </div>
      <div class="section">
        <h2>Issuance history</h2>
        <div class="card"><table>
          <thead><tr><th>Year</th><th>Series</th><th>Par amount</th><th>Avg rate</th></tr></thead>
          <tbody>${iss.history.map(h => `<tr><td class="mono">${h.year}</td><td>${esc(h.label)}</td><td class="mono">${fmtMoney(h.amount * 1e6)}</td><td class="mono">${esc(h.rate)}</td></tr>`).join("")}</tbody>
        </table></div>
      </div>
    </div>
    <aside>
      <div class="card">
        <h3 style="margin-bottom:.8rem">Financing team</h3>
        <div class="kv"><span class="k">Municipal advisor</span><span>${esc(iss.advisor)}</span></div>
        <div class="kv"><span class="k">Bond counsel</span><span>${esc(iss.counsel)}</span></div>
        <div class="kv"><span class="k">Rating</span><span>${esc(iss.rating)}</span></div>
      </div>
      <div class="card" style="margin-top:1.2rem">
        <h3 style="margin-bottom:.5rem">Investor relations</h3>
        <p class="muted" style="font-size:.86rem;margin-bottom:.7rem">Get notified about upcoming deals (mock).</p>
        <div class="field" style="margin-bottom:.6rem"><input id="irEmail" type="email" placeholder="you@email.com"></div>
        <button class="btn btn-primary btn-block btn-sm" onclick="irSignup('${iss.id}')">Notify me</button>
      </div>
    </aside>
  </div>`;
}

/* ---------------- view: issuer studio (create an issuance) ---------------- */
function viewIssueStudio() {
  return `
  <div class="page-head">
    <div class="eyebrow">Issuer Studio</div>
    <h1>Structure a new issuance</h1>
    <p class="lede">Fill the standardized form, add your maturities, and publish. In the real product this would deploy the series and disclosure; here it creates a mock offering you can then invest in.</p>
  </div>
  <div class="split">
    <div class="card">
      <div class="field"><label>Issuer</label>
        <select id="f-issuer">${allIssuers().map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Series title</label><input id="f-title" placeholder="e.g. Parks & Climate Resilience, Series 2026A"></div>
      <div class="grid cols-2" style="gap:0 1.2rem">
        <div class="field"><label>Instrument</label>
          <select id="f-kind"><option>General Obligation</option><option>Revenue Bond</option><option>Revenue Anticipation Note</option></select>
        </div>
        <div class="field"><label>Rating (mock)</label>
          <select id="f-rating"><option>AAA</option><option selected>AA</option><option>A1</option><option>BBB+</option><option>Unrated</option></select>
        </div>
      </div>
      <div class="field"><label>Purpose / project</label><textarea id="f-purpose" rows="2" placeholder="What the proceeds build…"></textarea></div>
      <div class="grid cols-2" style="gap:0 1.2rem">
        <div class="field"><label>Total raise target ($)</label><input id="f-target" type="number" value="5000000" min="1000"></div>
        <div class="field"><label>Minimum investment ($)</label><input id="f-min" type="number" value="100" min="1"></div>
      </div>

      <hr class="sep">
      <h3 style="margin-bottom:.8rem">Maturities</h3>
      <div id="matList"></div>
      <button class="btn btn-ghost btn-sm" onclick="addMat()">+ Add maturity</button>

      <hr class="sep">
      <h3 style="margin-bottom:.8rem">Use of proceeds <span class="faint" style="font-weight:400;font-size:.8rem">(programmatically enforced)</span></h3>
      <div id="uopList"></div>
      <button class="btn btn-ghost btn-sm" onclick="addUop()">+ Add category</button>

      <hr class="sep">
      <button class="btn btn-primary btn-block" onclick="publishOffering()">Publish issuance →</button>
    </div>
    <aside>
      <div class="banner info">The token is a “digital twin”; a traditional <b>Master Indenture</b> remains the legal wrapper. This mock skips the legal + chain layers and just records your offering locally.</div>
      <div class="card" style="margin-top:1.2rem">
        <h3 style="margin-bottom:.6rem">What you're replacing</h3>
        <div class="kv"><span class="k">Underwriter discount</span><span style="color:var(--red)">cut</span></div>
        <div class="kv"><span class="k">Paying agent</span><span style="color:var(--red)">cut</span></div>
        <div class="kv"><span class="k">Manual settlement</span><span style="color:var(--red)">cut</span></div>
        <div class="kv"><span class="k">Bond counsel</span><span class="muted">kept</span></div>
        <div class="kv"><span class="k">Disclosure (EMMA)</span><span class="muted">kept</span></div>
      </div>
    </aside>
  </div>`;
}

/* ---------------- view: portfolio ---------------- */
function viewPortfolio() {
  const h = STATE.holdings;
  if (!h.length) {
    return `<div class="page-head"><div class="eyebrow">My portfolio</div><h1>Your holdings</h1></div>
      <div class="empty"><h2>No holdings yet</h2><p class="muted">Invest in an open offering to see it here.</p><a class="btn btn-primary btn-sm" href="#/">Browse offerings</a></div>`;
  }
  const totalFace = h.reduce((s, x) => s + x.faceValue, 0);
  const annualCoupon = h.reduce((s, x) => s + x.faceValue * x.coupon / 100, 0);
  const nowYear = new Date().getFullYear();
  return `
  <div class="page-head"><div class="eyebrow">My portfolio</div><h1>Your holdings</h1></div>
  <div class="card" style="margin-bottom:1.4rem"><div class="stat-grid">
    <div class="stat"><div class="num">${fmtFull(totalFace)}</div><div class="lbl">Face value held</div></div>
    <div class="stat"><div class="num accent">${fmtFull(Math.round(annualCoupon))}</div><div class="lbl">Annual coupon (tax-exempt)</div></div>
    <div class="stat"><div class="num">${h.length}</div><div class="lbl">Positions</div></div>
  </div></div>
  <div class="card"><table>
    <thead><tr><th>Series</th><th>Maturity</th><th>Coupon</th><th>Units</th><th>Face value</th><th></th></tr></thead>
    <tbody>
      ${h.map((x, idx) => {
        const o = getOffering(STATE, x.offeringId);
        const matured = x.year <= nowYear;
        return `<tr>
          <td><div style="font-weight:600">${esc(o ? o.title.split("—")[0].trim() : x.offeringId)}</div><div class="faint" style="font-size:.78rem">${esc(o ? getIssuer(o.issuerId).short : "")}</div></td>
          <td class="mono">${x.year}</td>
          <td class="mono">${x.coupon.toFixed(2)}%</td>
          <td class="mono">${x.units}</td>
          <td class="mono">${fmtFull(x.faceValue)}</td>
          <td style="text-align:right">${matured ? `<button class="btn btn-primary btn-sm" onclick="redeem(${idx})">Redeem at par</button>` : `<span class="chip">Matures ${x.year}</span>`}</td>
        </tr>`;
      }).join("")}
    </tbody>
  </table></div>
  <div class="banner info" style="margin-top:1.2rem">Coupons and redemptions are mocked. "Redeem at par" is enabled for any maturity in the past so you can exercise the flow.</div>`;
}

/* ---------------- view: issuer dashboard (programmable use-of-proceeds) ---------------- */
function viewIssuerDashboard(id) {
  const o = getOffering(STATE, id);
  if (!o) return notFound();
  const iss = getIssuer(o.issuerId);
  const disb = STATE.disbursed[id] || [];
  const spent = disb.filter(d => d.ok).reduce((s, d) => s + d.amount, 0);
  return `
  <div class="back" onclick="history.back()">← Back</div>
  <div class="page-head">
    <div class="eyebrow">Issuer dashboard · ${esc(iss.short)}</div>
    <h1>${esc(o.title.split("—")[0].trim())}</h1>
    <p class="lede">Real-time view of funds raised and disbursed. Every disbursement is checked against the authorized use-of-proceeds before it can execute.</p>
  </div>
  <div class="card" style="margin-bottom:1.4rem"><div class="stat-grid">
    <div class="stat"><div class="num accent">${fmtMoney(o.raised)}</div><div class="lbl">Raised</div></div>
    <div class="stat"><div class="num">${fmtMoney(spent)}</div><div class="lbl">Disbursed</div></div>
    <div class="stat"><div class="num">${fmtMoney(Math.max(0, o.raised - spent))}</div><div class="lbl">Available</div></div>
    <div class="stat"><div class="num">${o.useOfProceeds.length}</div><div class="lbl">Authorized categories</div></div>
  </div></div>

  <div class="split">
    <div class="card">
      <h3 style="margin-bottom:.3rem">Request a disbursement</h3>
      <p class="muted" style="font-size:.86rem;margin-bottom:1rem">Try an unauthorized purpose (e.g. “payroll”) to see the programmable guard reject it.</p>
      <div class="field"><label>Purpose</label><input id="d-purpose" list="uopOpts" placeholder="e.g. ${esc(o.useOfProceeds[0].name)}">
        <datalist id="uopOpts">${o.useOfProceeds.map(u => `<option value="${esc(u.name)}">`).join("")}</datalist>
      </div>
      <div class="field"><label>Amount ($)</label><input id="d-amount" type="number" value="250000" min="1"></div>
      <button class="btn btn-primary btn-block" onclick="disburse('${o.id}')">Submit disbursement</button>
      <div id="disbResult" style="margin-top:1rem"></div>
    </div>
    <aside>
      <div class="card">
        <h3 style="margin-bottom:.8rem">Authorized uses</h3>
        ${o.useOfProceeds.map(u => `<div class="kv"><span class="k">${esc(u.name)}</span><span>${u.pct}%</span></div>`).join("")}
      </div>
      <div class="card" style="margin-top:1.2rem">
        <h3 style="margin-bottom:.8rem">Disbursement log</h3>
        ${disb.length ? disb.slice().reverse().map(d => `<div class="kv"><span class="k">${esc(d.purpose)}</span><span style="color:${d.ok ? "var(--green)" : "var(--red)"}">${d.ok ? "✓ " + fmtMoney(d.amount) : "✗ blocked"}</span></div>`).join("") : `<div class="faint" style="font-size:.85rem">No disbursements yet.</div>`}
      </div>
    </aside>
  </div>`;
}

/* ---------------- interactions ---------------- */
function go(path) { location.hash = "#" + path; }
function notFound() { return `<div class="empty"><h2>Not found</h2><a class="btn btn-primary btn-sm" href="#/">Back</a></div>`; }
function docIcon(t) { return ({ POS: "📄", OS: "📄", CDA: "📑", IND: "⚖️", ENG: "🏗️", UOP: "🎯" })[t] || "📄"; }

/* --- modal helpers --- */
function openModal(html) { modalRoot.innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()">${html}</div>`; }
function closeModal() { modalRoot.innerHTML = ""; }

/* --- mock KYC --- */
function requireKyc(then) {
  if (STATE.kyc.verified) { then(); return; }
  openModal(`<div class="modal">
    <span class="modal-close" onclick="closeModal()">×</span>
    <div class="eyebrow">Mock identity check</div>
    <h2>Verify to invest</h2>
    <p class="muted" style="font-size:.9rem;margin:.5rem 0 1rem">No real data leaves your browser. This mirrors the KYC / accredited-investor gate.</p>
    <div class="field"><label>Full name</label><input id="kyc-name" placeholder="Jane Resident"></div>
    <div class="field"><label>State of residence</label><input id="kyc-state" placeholder="NY" value="NY"></div>
    <button class="btn btn-primary btn-block" onclick="doKyc()">Verify (mock)</button>
  </div>`);
  requireKyc._then = then;
}
function doKyc() {
  const name = (document.getElementById("kyc-name").value || "Verified Investor").trim();
  const st = (document.getElementById("kyc-state").value || "NY").trim();
  STATE.kyc = { verified: true, name, state: st };
  saveState(STATE); syncNav(location.hash.slice(1)); closeModal();
  toast("Identity verified ✓");
  if (requireKyc._then) { const f = requireKyc._then; requireKyc._then = null; f(); }
}

/* --- invest (delivery-vs-payment mock) --- */
function invest(offeringId, year) {
  requireKyc(() => {
    const o = getOffering(STATE, offeringId);
    const mat = o.maturities.find(m => m.year === year) || o.maturities[0];
    openModal(`<div class="modal wide">
      <span class="modal-close" onclick="closeModal()">×</span>
      <div class="eyebrow">${esc(o.kind)} · ${mat.year} maturity · ${mat.coupon.toFixed(2)}% coupon</div>
      <h2>Invest — ${esc(o.title.split("—")[0].trim())}</h2>
      <div class="field" style="margin-top:1rem"><label>Number of units ($${o.minInvestment} face each)</label>
        <input id="inv-units" type="number" min="1" value="10" oninput="invRecalc('${offeringId}',${mat.year})"></div>
      <div class="field"><label>Pay with</label>
        <select id="inv-pay"><option>USDC (mock stablecoin)</option><option>Bank account (mock ACH)</option></select></div>
      <div class="card tight" style="background:var(--bg);margin:.4rem 0 1rem">
        <div class="kv"><span class="k">Face value</span><span id="inv-face" class="mono"></span></div>
        <div class="kv"><span class="k">Annual coupon (tax-exempt)</span><span id="inv-coupon" class="mono" style="color:var(--green)"></span></div>
        <div class="kv"><span class="k">Settlement</span><span>Atomic DvP · T+0 (mock)</span></div>
      </div>
      <button class="btn btn-primary btn-block" onclick="confirmInvest('${offeringId}',${mat.year})">Confirm purchase</button>
      <div class="faint" style="font-size:.76rem;text-align:center;margin-top:.7rem">Delivery-versus-payment: bond and payment settle together, or not at all.</div>
    </div>`);
    invRecalc(offeringId, year);
  });
}
function invRecalc(offeringId, year) {
  const o = getOffering(STATE, offeringId);
  const mat = o.maturities.find(m => m.year === year) || o.maturities[0];
  const units = Math.max(1, parseInt(document.getElementById("inv-units").value || "1", 10));
  const face = units * o.minInvestment;
  document.getElementById("inv-face").textContent = fmtFull(face);
  document.getElementById("inv-coupon").textContent = fmtFull(Math.round(face * mat.coupon / 100)) + " / yr";
}
function confirmInvest(offeringId, year) {
  const o = getOffering(STATE, offeringId);
  const mat = o.maturities.find(m => m.year === year) || o.maturities[0];
  const units = Math.max(1, parseInt(document.getElementById("inv-units").value || "1", 10));
  const face = units * o.minInvestment;
  STATE.holdings.push({ offeringId, year: mat.year, coupon: mat.coupon, units, faceValue: face, ts: Date.now() });
  // reflect raised amount on custom + seed (mutate in-memory; seed persists only for session)
  o.raised = Math.min(o.target, o.raised + face);
  if (STATE.customOfferings.find(c => c.id === offeringId)) saveState(STATE);
  saveState(STATE);
  closeModal();
  toast(`Purchased ${units} unit(s) · ${fmtFull(face)} — settled T+0 ✓`);
  go("/portfolio");
}

/* --- redeem --- */
function redeem(idx) {
  const x = STATE.holdings[idx];
  if (!x) return;
  STATE.holdings.splice(idx, 1);
  saveState(STATE);
  toast(`Redeemed ${fmtFull(x.faceValue)} at par ✓`);
  router();
}

/* --- issuer studio: maturities & uop editors --- */
let matSeq = 0, uopSeq = 0;
function addMat(year = "", coupon = "", price = "100") {
  const id = "m" + (matSeq++);
  const div = document.createElement("div");
  div.className = "mat-row"; div.id = id;
  div.innerHTML = `<input placeholder="Maturity yr" type="number" value="${year}" data-k="year">
    <input placeholder="Coupon %" type="number" step="0.01" value="${coupon}" data-k="coupon">
    <input placeholder="Price" type="number" step="0.01" value="${price}" data-k="price">
    <span class="x" onclick="document.getElementById('${id}').remove()">×</span>`;
  document.getElementById("matList").appendChild(div);
}
function addUop(name = "", pct = "") {
  const id = "u" + (uopSeq++);
  const div = document.createElement("div");
  div.className = "mat-row"; div.id = id;
  div.style.gridTemplateColumns = "2fr 1fr auto";
  div.innerHTML = `<input placeholder="Category (e.g. Water capex)" value="${name}" data-k="name">
    <input placeholder="%" type="number" value="${pct}" data-k="pct">
    <span class="x" onclick="document.getElementById('${id}').remove()">×</span>`;
  document.getElementById("uopList").appendChild(div);
}
function publishOffering() {
  const v = (id) => document.getElementById(id).value.trim();
  const title = v("f-title");
  if (!title) { toast("Add a series title"); return; }
  const mats = [...document.querySelectorAll("#matList .mat-row")].map(r => {
    const g = (k) => r.querySelector(`[data-k="${k}"]`).value;
    return { year: parseInt(g("year"), 10), coupon: parseFloat(g("coupon")) || 0, price: parseFloat(g("price")) || 100 };
  }).filter(m => m.year);
  if (!mats.length) { toast("Add at least one maturity"); return; }
  let uop = [...document.querySelectorAll("#uopList .mat-row")].map(r => {
    const g = (k) => r.querySelector(`[data-k="${k}"]`).value;
    return { name: g("name").trim(), pct: parseFloat(g("pct")) || 0 };
  }).filter(u => u.name);
  if (!uop.length) uop = [{ name: "Project capex", pct: 90 }, { name: "Issuance costs", pct: 10 }];
  const id = "custom-" + Date.now();
  const off = {
    id, issuerId: v("f-issuer"), title, kind: v("f-kind"),
    purpose: v("f-purpose") || "Issued via Polis Issuer Studio.",
    taxStatus: "Federally tax-exempt", rating: v("f-rating"),
    minInvestment: parseInt(v("f-min"), 10) || 100,
    target: parseInt(v("f-target"), 10) || 1_000_000, raised: 0,
    closeDate: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10),
    status: "open", maturities: mats, useOfProceeds: uop,
    docs: [{ name: "Preliminary Official Statement", type: "POS", date: new Date().toISOString().slice(0, 10), pages: 64 },
           { name: "Use-of-Proceeds Schedule", type: "UOP", date: new Date().toISOString().slice(0, 10), pages: 4 }]
  };
  STATE.customOfferings.unshift(off);
  saveState(STATE);
  toast("Issuance published ✓");
  go("/offering/" + id);
}

/* --- programmable disbursement --- */
function disburse(offeringId) {
  const o = getOffering(STATE, offeringId);
  const purpose = (document.getElementById("d-purpose").value || "").trim();
  const amount = parseInt(document.getElementById("d-amount").value || "0", 10);
  const authorized = o.useOfProceeds.some(u => u.name.toLowerCase() === purpose.toLowerCase());
  const out = document.getElementById("disbResult");
  if (!purpose || !amount) { out.innerHTML = `<div class="banner warn">Enter a purpose and amount.</div>`; return; }
  STATE.disbursed[offeringId] = STATE.disbursed[offeringId] || [];
  STATE.disbursed[offeringId].push({ purpose, amount, ok: authorized, ts: Date.now() });
  saveState(STATE);
  out.innerHTML = authorized
    ? `<div class="banner ok">✓ Approved. “${esc(purpose)}” is an authorized use — ${fmtMoney(amount)} released and recorded on the audit trail.</div>`
    : `<div class="banner bad">✗ Blocked by the smart-contract guard. “${esc(purpose)}” is not in the authorized use-of-proceeds, so funds cannot move.</div>`;
  // re-render dashboard sidebar log after a beat
  setTimeout(() => { if (location.hash.includes("/dashboard/")) router(); }, 1400);
}

/* --- IR signup --- */
function irSignup(issuerId) {
  const email = (document.getElementById("irEmail").value || "").trim();
  if (!email || !email.includes("@")) { toast("Enter a valid email"); return; }
  STATE.irSignups.push({ issuerId, email });
  saveState(STATE);
  toast("You're on the list ✓ (mock)");
  document.getElementById("irEmail").value = "";
}

/* --- toast --- */
let toastT;
function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el);
    Object.assign(el.style, { position: "fixed", bottom: "84px", left: "50%", transform: "translateX(-50%)", background: "var(--bg3)", border: "1px solid var(--line2)", color: "var(--ink)", padding: ".7rem 1.1rem", borderRadius: "10px", fontSize: ".9rem", fontWeight: "600", zIndex: "200", boxShadow: "0 8px 30px rgba(0,0,0,.4)", transition: "opacity .2s", opacity: "0" }); }
  el.textContent = msg; el.style.opacity = "1";
  clearTimeout(toastT); toastT = setTimeout(() => { el.style.opacity = "0"; }, 2400);
}

/* ---------------- boot ---------------- */
function boot() {
  router();
  // seed the issuer-studio editors when that view mounts
  const obs = new MutationObserver(() => {
    if (document.getElementById("matList") && !document.getElementById("matList").dataset.seeded) {
      document.getElementById("matList").dataset.seeded = "1";
      addMat(2031, 4.25); addMat(2036, 4.60);
      addUop("Project capex", 70); addUop("Reserve", 20); addUop("Issuance costs", 10);
    }
  });
  obs.observe(app, { childList: true, subtree: true });
}
boot();
