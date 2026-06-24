/* ============================================================
   Polis — mock data + localStorage state
   No backend. No chain. Everything here is fictional.
   ============================================================ */

const SEED_ISSUERS = [
  {
    id: "nyctfa",
    name: "NYC Transitional Finance Authority",
    short: "NYC TFA",
    seal: "NY",
    location: "New York, NY",
    type: "State-authorized finance authority",
    rating: "Aa1 / AAA",
    about: "Semi-autonomous authority through which the City of New York issues debt for capital needs. Illustrative use here is a Building Aid Revenue Bond (BARB) funding healthier, greener public schools — issued directly to residents.",
    advisor: "Public Resources Advisory Group (mock)",
    counsel: "Hawkins Delafield & Wood (mock)",
    history: [
      { year: 2024, label: "Future Tax Secured, Subordinate", amount: 1500, rate: "4.1%" },
      { year: 2023, label: "Building Aid Revenue Bonds", amount: 1380, rate: "4.4%" },
      { year: 2022, label: "Future Tax Secured", amount: 950, rate: "3.9%" }
    ]
  },
  {
    id: "lakeview",
    name: "City of Lakeview",
    short: "Lakeview",
    seal: "LV",
    location: "Lakeview (illustrative)",
    type: "Mid-sized municipality",
    rating: "AA",
    about: "A mid-sized jurisdiction modernizing its water infrastructure. The illustrative jurisdiction from the Trusted Municipal Protocol concept paper — issuing a Revenue Anticipation Note with programmable use-of-proceeds.",
    advisor: "Hilltop Securities (mock)",
    counsel: "Orrick Herrington (mock)",
    history: [
      { year: 2023, label: "Water & Sewer Revenue", amount: 22, rate: "4.2%" },
      { year: 2021, label: "General Obligation", amount: 15, rate: "3.4%" }
    ]
  },
  {
    id: "rochester",
    name: "City of Rochester, NY",
    short: "Rochester",
    seal: "RC",
    location: "Rochester, NY",
    type: "Mid-sized municipality",
    rating: "A1",
    about: "Upstate municipality with aging urban infrastructure, funding public-facility renovation and equipment for essential city services with enhanced real-time use-of-proceeds transparency.",
    advisor: "Capital Markets Advisors (mock)",
    counsel: "Harris Beach (mock)",
    history: [
      { year: 2024, label: "General Obligation Serial", amount: 48, rate: "4.0%" },
      { year: 2022, label: "Public Improvement", amount: 35, rate: "3.6%" }
    ]
  }
];

// Each offering = one bond series with multiple maturities (tranches).
const SEED_OFFERINGS = [
  {
    id: "nyc-green-schools-2026",
    issuerId: "nyctfa",
    title: "Green Healthy Schools — Building Aid Revenue Bonds, Series 2026A",
    kind: "Revenue Bond",
    purpose: "Mold remediation, HVAC/air-quality upgrades, electrification, and green retrofits across NYC public schools.",
    taxStatus: "Federally tax-exempt for NY residents",
    rating: "AA",
    minInvestment: 100,
    target: 1380_000_000,
    raised: 412_000_000,
    closeDate: "2026-09-30",
    status: "open",
    maturities: [
      { year: 2031, coupon: 4.10, price: 100 },
      { year: 2036, coupon: 4.45, price: 100 },
      { year: 2041, coupon: 4.70, price: 100 },
      { year: 2046, coupon: 4.85, price: 100 }
    ],
    useOfProceeds: [
      { name: "Air-quality / HVAC", pct: 40 },
      { name: "Mold remediation", pct: 25 },
      { name: "Electrification & solar", pct: 25 },
      { name: "Issuance costs", pct: 10 }
    ],
    docs: [
      { name: "Preliminary Official Statement", type: "POS", date: "2026-08-12", pages: 214 },
      { name: "Continuing Disclosure Agreement", type: "CDA", date: "2026-08-12", pages: 18 },
      { name: "Building Condition Assessment", type: "ENG", date: "2026-07-01", pages: 96 },
      { name: "Use-of-Proceeds Schedule", type: "UOP", date: "2026-08-12", pages: 6 }
    ]
  },
  {
    id: "lakeview-water-ran-2026",
    issuerId: "lakeview",
    title: "Water Treatment Plant — Revenue Anticipation Notes, Series 2026",
    kind: "Revenue Anticipation Note",
    purpose: "Renovate the municipal water treatment plant; secured by water & wastewater utility revenue. Funds are programmatically locked to water infrastructure only.",
    taxStatus: "Federally tax-exempt",
    rating: "AA",
    minInvestment: 100,
    target: 2_000_000,
    raised: 1_240_000,
    closeDate: "2026-08-15",
    status: "open",
    maturities: [
      { year: 2027, coupon: 4.20, price: 100 }
    ],
    useOfProceeds: [
      { name: "Water treatment capex", pct: 78 },
      { name: "Liquidity reserve", pct: 15 },
      { name: "Issuance costs", pct: 7 }
    ],
    docs: [
      { name: "Preliminary Official Statement", type: "POS", date: "2026-07-20", pages: 88 },
      { name: "Master Indenture (Legal Wrapper)", type: "IND", date: "2026-07-20", pages: 42 },
      { name: "Use-of-Proceeds Schedule", type: "UOP", date: "2026-07-20", pages: 4 }
    ]
  },
  {
    id: "rochester-facilities-2025",
    issuerId: "rochester",
    title: "Public Facilities Renovation — General Obligation Bonds, Series 2025B",
    kind: "General Obligation",
    purpose: "Renovate public facilities and acquire equipment for essential city services; backed by the city's full faith and credit.",
    taxStatus: "Federally tax-exempt for NY residents",
    rating: "A1",
    minInvestment: 100,
    target: 48_000_000,
    raised: 48_000_000,
    closeDate: "2025-12-01",
    status: "funded",
    maturities: [
      { year: 2030, coupon: 3.90, price: 100 },
      { year: 2035, coupon: 4.20, price: 100 }
    ],
    useOfProceeds: [
      { name: "Facility renovation", pct: 60 },
      { name: "Equipment", pct: 32 },
      { name: "Issuance costs", pct: 8 }
    ],
    docs: [
      { name: "Final Official Statement", type: "OS", date: "2025-11-18", pages: 156 },
      { name: "Continuing Disclosure Agreement", type: "CDA", date: "2025-11-18", pages: 16 }
    ]
  }
];

const DEAL_CALENDAR = [
  { date: "Aug 12", t: "NYC Green Schools — POS posted", d: "Investor roadshow opens" },
  { date: "Aug 15", t: "Lakeview Water RAN — pricing", d: "Order period closes 12:00 ET" },
  { date: "Sep 02", t: "NYC Green Schools — retail order period", d: "Residents get priority" },
  { date: "Sep 30", t: "NYC Green Schools — closing", d: "Settlement & first disbursement" }
];

/* ----------------------- state (localStorage) ----------------------- */
const STATE_KEY = "polisDemoState_v1";

const DEFAULT_STATE = {
  kyc: { verified: false, name: "", state: "" },
  customOfferings: [],   // issuer-created offerings
  holdings: [],          // { offeringId, year, coupon, units, faceValue, ts }
  disbursed: {},         // offeringId -> [{ purpose, amount, ok, ts }]
  irSignups: []          // { issuerId, email }
};

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STATE_KEY) || "null");
    return s ? Object.assign({}, DEFAULT_STATE, s) : structuredClone(DEFAULT_STATE);
  } catch (e) { return structuredClone(DEFAULT_STATE); }
}
function saveState(s) {
  try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) {}
}

/* combined views */
function allIssuers() { return SEED_ISSUERS; }
function allOfferings(state) {
  return [...(state.customOfferings || []), ...SEED_OFFERINGS];
}
function getOffering(state, id) { return allOfferings(state).find(o => o.id === id); }
function getIssuer(id) { return SEED_ISSUERS.find(i => i.id === id); }

/* helpers */
function fmtMoney(n) {
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(n % 1e9 === 0 ? 0 : 2) + "B";
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 2) + "M";
  if (n >= 1e3) return "$" + (n / 1e3).toFixed(0) + "K";
  return "$" + Number(n).toLocaleString();
}
function fmtFull(n) { return "$" + Number(n).toLocaleString(); }
function pct(a, b) { return b ? Math.min(100, Math.round((a / b) * 100)) : 0; }
