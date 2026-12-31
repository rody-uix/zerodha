import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 4173;
const ASSETS_DIR = '/Users/rodipui/Documents/Rodip info/zerodha/CoinByZerodha/CoinByZerodha/Resources/Assets.xcassets';

const MIME = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json',
};

function findAssetFile(assetKey) {
  const clean = assetKey.replace(/[^a-zA-Z0-9_-]/g, '');
  const dir = path.join(ASSETS_DIR, `${clean}.imageset`);
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg') || f.endsWith('.png'));
  if (!files.length) return null;
  return path.join(dir, files[0]);
}

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Coin" />
<title>Coin by Zerodha</title>
<style>
  :root {
    --bg: #ffffff;
    --bg-elev: #f7f8fa;
    --text: #1c1f24;
    --sub: #667085;
    --border: #e6e9ef;
    --brand: #387ed1;
    --brand-soft: #eef4fc;
    --profit: #168a4e;
    --loss: #c93b3b;
    --warn: #b86e00;
  }
  body.dark {
    --bg: #000000;
    --bg-elev: #1c1c1e;
    --text: #f5f7fa;
    --sub: #9ba3af;
    --border: #2c2c2e;
    --brand: #4f94e8;
    --brand-soft: #16253a;
    --profit: #30b86f;
    --loss: #e85d5d;
    --warn: #e69924;
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body {
    margin: 0; padding: 0; height: 100%; background: var(--bg); color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .num { font-variant-numeric: tabular-nums; }
  .app {
    max-width: 430px; margin: 0 auto; min-height: 100dvh; background: var(--bg);
    display: flex; flex-direction: column; position: relative;
    padding-top: env(safe-area-inset-top);
  }
  .scroll { flex: 1; overflow-y: auto; padding-bottom: calc(88px + env(safe-area-inset-bottom)); }
  .pad { padding: 0 16px; }
  .card {
    background: var(--bg); border: 1px solid var(--border); border-radius: 16px; padding: 16px;
  }
  .soft-card {
    background: var(--bg-elev); border-radius: 14px; padding: 14px;
  }
  .row { display: flex; align-items: center; gap: 12px; }
  .between { display: flex; align-items: center; justify-content: space-between; }
  .col { display: flex; flex-direction: column; }
  .btn-primary {
    width: 100%; height: 48px; border: none; border-radius: 10px; background: var(--brand);
    color: #fff; font-size: 15px; font-weight: 600; cursor: pointer;
  }
  .btn-secondary {
    width: 100%; height: 48px; border: none; border-radius: 10px; background: var(--bg-elev);
    color: var(--brand); font-size: 15px; font-weight: 600; cursor: pointer;
  }
  .btn-text {
    background: none; border: none; color: var(--brand); font-size: 14px; font-weight: 600;
    cursor: pointer; padding: 8px 4px;
  }
  .logo-box {
    width: 40px; height: 40px; border-radius: 10px; background: #fff;
    border: 1px solid var(--border); overflow: hidden; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
  }
  .logo-box img { width: 100%; height: 100%; object-fit: contain; }
  .divider { height: 1px; background: var(--border); margin: 0 16px; }
  .tabbar {
    position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
    width: 100%; max-width: 430px; background: var(--bg);
    border-top: 1px solid var(--border);
    display: grid; grid-template-columns: repeat(4, 1fr);
    padding: 8px 4px calc(10px + env(safe-area-inset-bottom)); z-index: 30;
  }
  .tab-btn {
    background: none; border: none; color: var(--sub); display: flex; flex-direction: column;
    align-items: center; gap: 4px; font-size: 11px; font-weight: 500; cursor: pointer; padding: 4px 0;
  }
  .tab-btn.active { color: var(--brand); font-weight: 600; }
  .tab-btn svg { width: 22px; height: 22px; stroke: currentColor; fill: none; stroke-width: 1.8; }
  .pill {
    border: none; border-radius: 999px; height: 34px; padding: 0 14px;
    font-size: 13px; font-weight: 500; background: transparent; color: var(--sub); cursor: pointer;
  }
  .pill.active { background: var(--bg-elev); color: var(--brand); font-weight: 600; }
  .chip {
    border: 1px solid var(--border); border-radius: 999px; height: 34px; padding: 0 14px;
    font-size: 13px; background: var(--bg); color: var(--text); cursor: pointer;
  }
  .chip.active { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); font-weight: 600; }
  .sheet-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.42); z-index: 50;
    display: flex; align-items: flex-end; justify-content: center;
  }
  .sheet {
    width: 100%; max-width: 430px; max-height: 92dvh; overflow-y: auto;
    background: var(--bg); border-radius: 20px 20px 0 0;
    padding: 18px 16px calc(24px + env(safe-area-inset-bottom));
  }
  .cat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .cat-card {
    border: 1px solid var(--border); border-radius: 14px; padding: 12px; background: var(--bg);
    display: flex; align-items: center; gap: 10px; cursor: pointer; text-align: left;
  }
  .cat-card.active { border-color: var(--brand); background: var(--brand-soft); }
  .cat-icon {
    width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 18px;
  }
  .search-box {
    display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 14px;
    border: 1px solid var(--border); border-radius: 12px; background: var(--bg);
  }
  .search-box input {
    border: none; outline: none; background: transparent; color: var(--text);
    font-size: 15px; width: 100%;
  }
  .amount-input {
    border: none; outline: none; background: transparent; color: var(--text);
    font-size: 34px; font-weight: 700; text-align: center; width: 180px;
  }
  .profit { color: var(--profit); }
  .loss { color: var(--loss); }
  .sub { color: var(--sub); }
</style>
</head>
<body>
<div id="root" class="app"></div>
<script>
const FUNDS = [
  { id:"122639", name:"Parag Parikh Flexi Cap Fund", amc:"PPFAS", cat:"Equity", sub:"Flexi Cap", nav:84.62, prev:84.18, r3:21.4, r5:24.1, exp:0.62, aum:82450, minSIP:1000, minLump:1000, exit:"2% within 1 year", risk:"Very High", elss:false },
  { id:"118989", name:"HDFC Mid-Cap Opportunities Fund", amc:"HDFC", cat:"Equity", sub:"Mid Cap", nav:189.45, prev:188.20, r3:26.8, r5:28.5, exp:0.76, aum:74120, minSIP:100, minLump:100, exit:"1% within 1 year", risk:"Very High", elss:false },
  { id:"120503", name:"Axis ELSS Tax Saver Fund", amc:"AXIS", cat:"ELSS", sub:"ELSS Tax Saver", nav:96.40, prev:96.05, r3:13.1, r5:15.8, exp:0.78, aum:36100, minSIP:500, minLump:500, exit:"Nil (3-year SEBI lock-in)", risk:"Very High", elss:true },
  { id:"119598", name:"SBI Nifty 50 Index Fund", amc:"SBI", cat:"Equity", sub:"Nifty 50 Index", nav:214.12, prev:213.40, r3:14.2, r5:16.4, exp:0.18, aum:9240, minSIP:500, minLump:5000, exit:"0.20% within 15 days", risk:"Very High", elss:false },
  { id:"135781", name:"Mirae Asset ELSS Tax Saver Fund", amc:"MIRAE", cat:"ELSS", sub:"ELSS Tax Saver", nav:49.84, prev:49.51, r3:17.6, r5:21.8, exp:0.58, aum:24860, minSIP:500, minLump:500, exit:"Nil (3-year SEBI lock-in)", risk:"Very High", elss:true },
  { id:"120847", name:"Quant Small Cap Fund", amc:"QUANT", cat:"Equity", sub:"Small Cap", nav:268.34, prev:269.10, r3:29.4, r5:41.2, exp:0.64, aum:26400, minSIP:1000, minLump:5000, exit:"1% within 1 year", risk:"Very High", elss:false },
  { id:"118778", name:"Nippon India Small Cap Fund", amc:"NIPPON", cat:"Equity", sub:"Small Cap", nav:178.92, prev:177.95, r3:27.9, r5:32.4, exp:0.68, aum:61200, minSIP:100, minLump:5000, exit:"1% within 1 month", risk:"Very High", elss:false },
  { id:"119062", name:"HDFC Balanced Advantage Fund", amc:"HDFC", cat:"Hybrid", sub:"Dynamic Asset", nav:524.30, prev:522.90, r3:21.8, r5:22.6, exp:0.78, aum:94200, minSIP:100, minLump:100, exit:"1% within 1 year", risk:"High", elss:false },
  { id:"119091", name:"HDFC Liquid Fund", amc:"HDFC", cat:"Debt", sub:"Liquid", nav:4912.40, prev:4911.45, r3:6.48, r5:5.42, exp:0.20, aum:64500, minSIP:100, minLump:100, exit:"Graded within 7 days", risk:"Low", elss:false },
  { id:"148404", name:"Zerodha Nifty LargeMidcap 250", amc:"ZERODHA", cat:"Equity", sub:"Index", nav:13.84, prev:13.79, r3:18.4, r5:20.1, exp:0.25, aum:2180, minSIP:100, minLump:100, exit:"Nil", risk:"Very High", elss:false },
  { id:"120586", name:"ICICI Prudential Bluechip Fund", amc:"ICICI", cat:"Equity", sub:"Large Cap", nav:112.18, prev:111.72, r3:18.9, r5:20.4, exp:0.86, aum:63800, minSIP:100, minLump:100, exit:"1% within 1 year", risk:"Very High", elss:false },
  { id:"119775", name:"Kotak Corporate Bond Fund", amc:"KOTAK", cat:"Debt", sub:"Corporate Bond", nav:3684.10, prev:3683.20, r3:6.42, r5:6.55, exp:0.34, aum:14200, minSIP:100, minLump:100, exit:"Nil", risk:"Moderate", elss:false }
];

const state = {
  screen: 'onboarding', // onboarding | loginMethod | main
  slide: 0,
  tab: 'home', // home | investments | discover | account
  invSeg: 'Holdings', // Holdings | SIPs | Orders
  search: '',
  category: null,
  selectedFund: null,
  sheet: null, // { type: 'buy'|'sip'|'redeem'|'success'|'cdsl', fund, ... }
  dark: false,
  hideBalance: false,
  holdings: [
    { fundID:"122639", units:1480.50, avgNAV:64.16, invested:95000 },
    { fundID:"118989", units:365.25, avgNAV:142.36, invested:52000 },
    { fundID:"120503", units:520.0, avgNAV:80.76, invested:42000, unlockedUnits:320 },
    { fundID:"119598", units:168.40, avgNAV:178.15, invested:30000 }
  ],
  sips: [
    { id:"s1", fundID:"122639", amount:10000, day:5, status:"Active", stepUp:10 },
    { id:"s2", fundID:"118989", amount:5000, day:10, status:"Active", stepUp:0 }
  ],
  orders: [],
  buyAmount: 5000,
  conditional: false,
  cdslOtp: ''
};

function fmtINR(n, signed=false) {
  const s = Math.round(Math.abs(n)).toLocaleString('en-IN');
  if (n < 0) return '-₹' + s;
  return (signed && n > 0 ? '+₹' : '₹') + s;
}
function fundById(id) { return FUNDS.find(f => f.id === id); }
function totals() {
  let inv = 0, cur = 0, day = 0;
  for (const h of state.holdings) {
    const f = fundById(h.fundID);
    inv += h.invested;
    cur += h.units * f.nav;
    day += h.units * (f.nav - f.prev);
  }
  const pnl = cur - inv;
  const pct = inv ? (pnl / inv) * 100 : 0;
  return { inv, cur, pnl, pct, day, dayPct: cur ? (day / cur) * 100 : 0 };
}

function render() {
  document.body.classList.toggle('dark', state.dark);
  const root = document.getElementById('root');
  if (state.screen === 'onboarding') { root.innerHTML = renderOnboarding(); return; }
  if (state.screen === 'loginMethod') { root.innerHTML = renderLoginMethod(); return; }
  if (state.selectedFund) { root.innerHTML = renderFundDetail(state.selectedFund) + renderSheet(); return; }

  let body = '';
  if (state.tab === 'home') body = renderHome();
  else if (state.tab === 'investments') body = renderInvestments();
  else if (state.tab === 'discover') body = renderDiscover();
  else body = renderAccount();

  root.innerHTML = '<div class="scroll">' + body + '</div>' + renderTabBar() + renderSheet();
}

function renderOnboarding() {
  const slides = [
    { img:'IllustDirectGrowth', title:'Direct mutual funds, no commission', sub:'Buy straight from fund houses. The commission you save stays invested.' },
    { img:'IllustMandateAutopay', title:'Flexible SIPs on your schedule', sub:'Start, pause, skip, or step up your SIPs anytime with instant UPI Autopay mandates.' },
    { img:'IllustCDSLSecurity', title:'Protected by CDSL demat security', sub:'Every unit stays safely in your CDSL demat account with transparent OTP checks.' }
  ];
  const s = slides[state.slide];
  return \`
    <div style="padding:18px 20px;display:flex;flex-direction:column;min-height:100dvh;justify-content:space-between;">
      <div class="row" style="gap:8px;">
        <img src="/assets/BrandCoinLogo" style="height:22px;" alt="Coin" />
        <span class="sub" style="font-size:14px;">by Zerodha</span>
      </div>
      <div style="text-align:center;margin:20px 0;" onclick="nextSlide()">
        <img src="/assets/\${s.img}" style="width:240px;height:240px;object-fit:contain;" />
      </div>
      <div>
        <h1 style="font-size:28px;line-height:1.18;margin:0 0 10px;">\${s.title}</h1>
        <p class="sub" style="font-size:15px;line-height:1.45;margin:0 0 22px;">\${s.sub}</p>
        <div style="display:flex;justify-content:center;gap:8px;margin-bottom:24px;">
          \${slides.map((_,i)=>\`<span onclick="setSlide(\${i})" style="height:6px;border-radius:99px;cursor:pointer;width:\${i===state.slide?22:6}px;background:\${i===state.slide?'var(--brand)':'var(--border)'};"></span>\`).join('')}
        </div>
        <button class="btn-primary" onclick="go('loginMethod')">Log in</button>
        <div style="height:10px;"></div>
        <button class="btn-secondary" onclick="go('main')">Continue as Demo Investor</button>
        <p class="sub" style="font-size:11px;text-align:center;margin-top:12px;">Mutual fund investments are subject to market risks. Read all scheme related documents carefully.</p>
      </div>
    </div>
  \`;
}

function renderLoginMethod() {
  return \`
    <div style="padding:14px 20px;display:flex;flex-direction:column;min-height:100dvh;">
      <button class="btn-text" style="align-self:flex-start;padding-left:0;color:var(--text);font-size:22px;" onclick="go('onboarding')">←</button>
      <h1 style="font-size:24px;margin:12px 0 8px;">How do you want to log in?</h1>
      <p class="sub" style="font-size:14px;margin:0 0 24px;">Coin uses your Zerodha account. Pick whichever is quicker for you right now.</p>
      <div onclick="go('main')" class="row" style="padding:16px 0;border-bottom:1px solid var(--border);cursor:pointer;">
        <div class="logo-box" style="width:38px;height:38px;padding:6px;"><img src="/assets/BrandKiteLogo" alt="Kite" /></div>
        <div class="col" style="flex:1;gap:2px;">
          <strong style="font-size:16px;">Log in with Kite</strong>
          <span class="sub" style="font-size:13px;">Approve Coin in the Kite app. No password to type.</span>
        </div>
        <span class="sub">›</span>
      </div>
      <div onclick="go('main')" class="row" style="padding:16px 0;border-bottom:1px solid var(--border);cursor:pointer;">
        <div class="logo-box" style="width:38px;height:38px;font-size:18px;">👤</div>
        <div class="col" style="flex:1;gap:2px;">
          <strong style="font-size:16px;">Log in with User ID</strong>
          <span class="sub" style="font-size:13px;">Use your Zerodha User ID, password and 6-digit code.</span>
        </div>
        <span class="sub">›</span>
      </div>
    </div>
  \`;
}

function renderHome() {
  const t = totals();
  const activeSIPs = state.sips.filter(s => s.status === 'Active');
  return \`
    <div class="pad" style="padding-top:14px;">
      <div class="between" style="margin-bottom:16px;">
        <div>
          <div style="font-size:26px;font-weight:700;">Hi, Aarav</div>
          <div class="sub" style="font-size:14px;">Welcome to Coin by Zerodha</div>
        </div>
        <button onclick="setTab('discover')" style="background:none;border:none;font-size:20px;color:var(--text);cursor:pointer;padding:8px;">🔍</button>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="between" style="margin-bottom:10px;">
          <strong style="font-size:16px;">Your investments</strong>
          <button onclick="toggleHide()" style="background:none;border:none;color:var(--sub);font-size:15px;cursor:pointer;">\${state.hideBalance ? '🙈' : '👁'}</button>
        </div>
        <div class="sub" style="font-size:12px;">Profit and loss</div>
        <div class="num profit" style="font-size:30px;font-weight:700;margin:2px 0;">
          \${state.hideBalance ? '₹ ••••••' : fmtINR(t.pnl, true)} <span style="font-size:18px;color:var(--sub);">↗</span>
        </div>
        <div class="num profit" style="font-size:14px;font-weight:600;margin-bottom:14px;">
          \${state.hideBalance ? '••••' : t.pct.toFixed(2) + '% overall'}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px;">
          <div><div class="sub" style="font-size:12px;">Invested</div><div class="num" style="font-weight:700;font-size:15px;">\${state.hideBalance?'₹ ••••':fmtINR(t.inv)}</div></div>
          <div><div class="sub" style="font-size:12px;">Current</div><div class="num" style="font-weight:700;font-size:15px;">\${state.hideBalance?'₹ ••••':fmtINR(t.cur)}</div></div>
          <div><div class="sub" style="font-size:12px;">XIRR</div><div class="num profit" style="font-weight:700;font-size:15px;">18.2%</div></div>
        </div>
        <div class="between" style="font-size:12px;">
          <span class="sub">1-day change (CDSL Demat)</span>
          <span class="num profit" style="font-weight:600;">\${state.hideBalance ? '••••' : fmtINR(t.day, true) + ' (+' + t.dayPct.toFixed(2) + '%)'}</span>
        </div>
      </div>

      <div class="card between" style="padding:14px 16px;margin-bottom:18px;cursor:pointer;" onclick="openSIPs()">
        <div class="row">
          <span style="font-size:18px;">📅</span>
          <div>
            <div style="font-weight:600;font-size:15px;">\${activeSIPs.length} upcoming SIPs</div>
            <div class="sub" style="font-size:12px;">Next debit on 5 Jan</div>
          </div>
        </div>
        <span class="sub">›</span>
      </div>

      <div class="between" style="margin-bottom:8px;">
        <strong style="font-size:17px;">Your holdings</strong>
        <button class="btn-text" onclick="setTab('investments')">See all</button>
      </div>
    </div>
    \${state.holdings.map(h => {
      const f = fundById(h.fundID);
      const cur = h.units * f.nav;
      const pnl = cur - h.invested;
      return \`
        <div onclick="openFund('\${f.id}')" class="row pad" style="padding-top:12px;padding-bottom:12px;cursor:pointer;">
          <div class="logo-box"><img src="/assets/AMC_\${f.amc}" alt="\${f.amc}" /></div>
          <div class="col" style="flex:1;min-width:0;">
            <div style="font-size:15px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${f.name}</div>
            <div class="sub" style="font-size:12px;">Direct Growth</div>
          </div>
          <div class="col" style="align-items:flex-end;">
            <div class="num" style="font-size:15px;font-weight:600;">\${fmtINR(cur)}</div>
            <div class="num profit" style="font-size:12px;font-weight:600;">\${fmtINR(pnl, true)}</div>
          </div>
        </div>
        <div class="divider"></div>
      \`;
    }).join('')}
  \`;
}

function renderDiscover() {
  const list = FUNDS.filter(f => {
    if (state.category && f.cat !== state.category) return false;
    if (state.search && !(f.name + ' ' + f.sub + ' ' + f.amc).toLowerCase().includes(state.search.toLowerCase())) return false;
    return true;
  });
  return \`
    <div class="pad" style="padding-top:14px;">
      <div style="font-size:28px;font-weight:700;margin-bottom:12px;">Discover</div>
      <div class="search-box" style="margin-bottom:18px;">
        <span>🔍</span>
        <input value="\${state.search}" oninput="setSearch(this.value)" placeholder="Search 3,000+ funds" />
      </div>
      \${!state.search ? \`
        <div class="between" style="margin-bottom:10px;">
          <strong style="font-size:17px;">Browse by category</strong>
          \${state.category ? '<button class="btn-text" onclick="setCat(null)">Clear</button>' : ''}
        </div>
        <div class="cat-grid" style="margin-bottom:16px;">
          \${[
            ['Equity','Grow over years','📊','#edf4fd','Equity'],
            ['Debt','Steadier returns','🏦','#ebf7f0','Debt'],
            ['Hybrid','Mix of both','⚖️','#edf4fd','Hybrid'],
            ['Solution oriented','Tax saving, ELSS','🛡️','#fef6e7','ELSS']
          ].map(([t,sub,ic,bg,cat]) => \`
            <button class="cat-card \${state.category===cat?'active':''}" onclick="setCat('\${cat}')">
              <div class="cat-icon" style="background:\${bg};">\${ic}</div>
              <div><div style="font-weight:600;font-size:14px;">\${t}</div><div class="sub" style="font-size:11px;">\${sub}</div></div>
            </button>
          \`).join('')}
        </div>
      \` : ''}
      <strong style="font-size:17px;display:block;margin-bottom:8px;">\${state.category ? state.category + ' funds' : 'Popular funds'}</strong>
    </div>
    \${list.map(f => \`
      <div onclick="openFund('\${f.id}')" class="row pad" style="padding-top:12px;padding-bottom:12px;cursor:pointer;">
        <div class="logo-box"><img src="/assets/AMC_\${f.amc}" alt="\${f.amc}" /></div>
        <div class="col" style="flex:1;min-width:0;">
          <div style="font-size:15px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${f.name}</div>
          <div class="sub" style="font-size:12px;">\${f.sub}, \${f.cat}</div>
        </div>
        <div class="col" style="align-items:flex-end;">
          <div class="num profit" style="font-size:15px;font-weight:600;">\${f.r3.toFixed(1)}%</div>
          <div class="sub" style="font-size:11px;">3Y return</div>
        </div>
      </div>
      <div class="divider"></div>
    \`).join('')}
  \`;
}

function renderInvestments() {
  const t = totals();
  let content = '';
  if (state.invSeg === 'Holdings') {
    content = \`
      <div class="pad" style="margin-bottom:14px;">
        <div class="card" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
          <div><div class="sub" style="font-size:12px;">Current value</div><div class="num" style="font-weight:700;">\${fmtINR(t.cur)}</div></div>
          <div><div class="sub" style="font-size:12px;">Invested</div><div class="num" style="font-weight:700;">\${fmtINR(t.inv)}</div></div>
          <div><div class="sub" style="font-size:12px;">Profit</div><div class="num profit" style="font-weight:700;">\${fmtINR(t.pnl, true)}</div></div>
        </div>
      </div>
      \${state.holdings.map(h => {
        const f = fundById(h.fundID);
        const cur = h.units * f.nav;
        const pnl = cur - h.invested;
        return \`
          <div onclick="openFund('\${f.id}')" class="row pad" style="padding-top:12px;padding-bottom:12px;cursor:pointer;">
            <div class="logo-box"><img src="/assets/AMC_\${f.amc}" alt="\${f.amc}" /></div>
            <div class="col" style="flex:1;min-width:0;">
              <div style="font-size:15px;font-weight:500;">\${f.name}</div>
              <div class="sub" style="font-size:12px;">Direct Growth \${f.elss ? '— ELSS (3Y lock-in)' : ''}</div>
            </div>
            <div class="col" style="align-items:flex-end;">
              <div class="num" style="font-size:15px;font-weight:600;">\${fmtINR(cur)}</div>
              <div class="num profit" style="font-size:12px;font-weight:600;">\${fmtINR(pnl, true)}</div>
            </div>
          </div>
          <div class="divider"></div>
        \`;
      }).join('')}
    \`;
  } else if (state.invSeg === 'SIPs') {
    content = '<div class="pad col" style="gap:12px;">' + state.sips.map(s => {
      const f = fundById(s.fundID);
      return \`
        <div class="card">
          <div class="row" style="margin-bottom:10px;">
            <div class="logo-box" style="width:36px;height:36px;"><img src="/assets/AMC_\${f.amc}" /></div>
            <div class="col" style="flex:1;"><strong style="font-size:14px;">\${f.name}</strong><span class="sub" style="font-size:12px;">Monthly on day \${s.day}</span></div>
            <strong class="num">\${fmtINR(s.amount)}</strong>
          </div>
          <div class="between">
            <span style="font-size:12px;font-weight:600;color:\${s.status==='Active'?'var(--profit)':'var(--warn)'};">\${s.status} \${s.stepUp ? '— Step-Up +' + s.stepUp + '%' : ''}</span>
            <button class="btn-text" onclick="toggleSIP('\${s.id}')">\${s.status==='Active'?'Pause':'Resume'}</button>
          </div>
        </div>
      \`;
    }).join('') + '</div>';
  } else {
    content = state.orders.length === 0 ? \`
      <div class="pad">
        <div class="soft-card" style="text-align:center;padding:22px 16px;margin-bottom:16px;">
          <img src="/assets/IllustEmptyOrders" style="width:176px;height:176px;object-fit:contain;" />
        </div>
        <h2 style="font-size:20px;margin:0 0 6px;">No orders in the last 30 days</h2>
        <p class="sub" style="font-size:14px;margin:0 0 18px;">Orders you place show here with their payment and allotment status.</p>
        <button class="btn-secondary" onclick="setTab('discover')">Explore funds</button>
      </div>
    \` : '<div class="pad col" style="gap:10px;">' + state.orders.map(o => \`
      <div class="card">
        <div class="between" style="font-size:12px;margin-bottom:4px;">
          <strong style="color:var(--brand);">\${o.type}</strong>
          <strong class="profit">\${o.status}</strong>
        </div>
        <div class="between"><strong>\${o.fundName}</strong><strong class="num">\${fmtINR(o.amount)}</strong></div>
      </div>
    \`).join('') + '</div>';
  }

  return \`
    <div class="pad" style="padding-top:14px;margin-bottom:12px;">
      <div style="font-size:28px;font-weight:700;margin-bottom:12px;">Investments</div>
      <div class="row" style="gap:6px;">
        \${['Holdings','SIPs','Orders'].map(seg => \`<button class="pill \${state.invSeg===seg?'active':''}" onclick="setInvSeg('\${seg}')">\${seg}</button>\`).join('')}
      </div>
    </div>
    \${content}
  \`;
}

function renderAccount() {
  return \`
    <div class="pad" style="padding-top:16px;">
      <div class="row" style="margin-bottom:22px;">
        <div style="width:52px;height:52px;border-radius:50%;background:var(--bg-elev);display:flex;align-items:center;justify-content:center;font-size:22px;">👤</div>
        <div><div style="font-size:20px;font-weight:700;">Aarav Mehta</div><div class="sub" style="font-size:14px;">User ID AB1234</div></div>
      </div>
      <div class="sub" style="font-size:13px;font-weight:600;margin:14px 0 6px;">App</div>
      <div class="between" style="padding:14px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="toggleDark()">
        <div><div style="font-size:16px;">Appearance</div><div class="sub" style="font-size:12px;">\${state.dark ? 'Dark Mode' : 'Light Mode (Coin White)'}</div></div>
        <span class="btn-text">\${state.dark ? 'Switch to Light' : 'Switch to Dark'}</span>
      </div>
      <div class="between" style="padding:14px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="go('onboarding')">
        <div><div style="font-size:16px;">Replay Onboarding & Login</div><div class="sub" style="font-size:12px;">View official Coin & Kite SVGs</div></div>
        <span class="sub">›</span>
      </div>
    </div>
  \`;
}

function renderFundDetail(fundId) {
  const f = fundById(fundId);
  const h = state.holdings.find(x => x.fundID === fundId);
  const dayPct = ((f.nav - f.prev) / f.prev) * 100;
  return \`
    <div class="scroll">
      <div class="pad" style="padding-top:10px;">
        <div class="between" style="margin-bottom:12px;">
          <button class="btn-text" style="padding-left:0;color:var(--text);font-size:22px;" onclick="closeFund()">←</button>
          <span class="sub" style="font-size:13px;">Direct Growth</span>
        </div>
        <div class="row" style="margin-bottom:14px;">
          <div class="logo-box" style="width:44px;height:44px;"><img src="/assets/AMC_\${f.amc}" /></div>
          <div>
            <div style="font-size:17px;font-weight:700;">\${f.name}</div>
            <div class="sub" style="font-size:12px;">Direct Growth, \${f.sub}, \${f.cat}</div>
          </div>
        </div>
        <div class="sub" style="font-size:12px;">NAV today</div>
        <div class="row" style="align-items:baseline;gap:8px;margin-bottom:14px;">
          <span class="num" style="font-size:28px;font-weight:700;">₹\${f.nav.toFixed(2)}</span>
          <span class="num \${dayPct>=0?'profit':'loss'}" style="font-size:14px;font-weight:600;">\${dayPct>=0?'+':''}\${dayPct.toFixed(2)}% today</span>
        </div>
      </div>

      <svg viewBox="0 0 390 150" style="width:100%;height:150px;display:block;">
        <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#387ed1" stop-opacity="0.18"/><stop offset="100%" stop-color="#387ed1" stop-opacity="0"/></linearGradient></defs>
        \${h ? '<line x1="0" y1="95" x2="390" y2="95" stroke="#d0d5dd" stroke-dasharray="4 4"/>' : ''}
        <path d="M0 120 Q70 112 130 92 T260 66 T390 22 L390 150 L0 150 Z" fill="url(#g)" />
        <path d="M0 120 Q70 112 130 92 T260 66 T390 22" fill="none" stroke="#387ed1" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="382" cy="24" r="5" fill="#387ed1" stroke="#fff" stroke-width="2"/>
      </svg>

      <div class="pad" style="margin-top:14px;">
        \${h ? \`
          <div class="soft-card" style="margin-bottom:16px;">
            <strong style="display:block;margin-bottom:10px;">Your holding</strong>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <div><div class="sub" style="font-size:12px;">Current</div><div class="num" style="font-weight:700;">\${fmtINR(h.units*f.nav)}</div></div>
              <div><div class="sub" style="font-size:12px;">Invested</div><div class="num" style="font-weight:700;">\${fmtINR(h.invested)}</div></div>
              <div><div class="sub" style="font-size:12px;">Profit</div><div class="num profit" style="font-weight:700;">\${fmtINR(h.units*f.nav - h.invested, true)}</div></div>
            </div>
          </div>
        \` : ''}
        \${[['Minimum SIP', fmtINR(f.minSIP)], ['Minimum lumpsum', fmtINR(f.minLump)], ['Expense ratio', f.exp.toFixed(2)+'%'], ['Exit load', f.exit], ['Riskometer', f.risk + ' risk'], ['Fund size (AUM)', '₹'+f.aum.toLocaleString('en-IN')+' Cr']].map(([k,v]) => \`
          <div class="between" style="padding:13px 0;border-bottom:1px solid var(--border);font-size:14px;">
            <span class="sub">\${k}</span><strong class="num">\${v}</strong>
          </div>
        \`).join('')}
      </div>
    </div>
    <div style="position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:var(--bg);border-top:1px solid var(--border);padding:12px 16px calc(12px + env(safe-area-inset-bottom));display:flex;gap:10px;z-index:40;">
      \${h ? \`<button class="btn-secondary" onclick="openSheet('cdsl','\${f.id}')">Redeem</button>\` : ''}
      <button class="btn-secondary" onclick="openSheet('sip','\${f.id}')">Start SIP</button>
      <button class="btn-primary" onclick="openSheet('buy','\${f.id}')">Buy</button>
    </div>
  \`;
}

function renderSheet() {
  if (!state.sheet) return '';
  const f = fundById(state.sheet.fundId);
  if (state.sheet.type === 'buy') {
    const est = (state.buyAmount / f.nav).toFixed(2);
    return \`
      <div class="sheet-backdrop" onclick="if(event.target===this)closeSheet()">
        <div class="sheet">
          <div class="between" style="margin-bottom:14px;"><strong>Buy</strong><button class="btn-text" style="color:var(--text);" onclick="closeSheet()">✕</button></div>
          <div class="row" style="margin-bottom:18px;">
            <div class="logo-box" style="width:38px;height:38px;"><img src="/assets/AMC_\${f.amc}" /></div>
            <div><strong style="font-size:14px;">\${f.name}</strong><div class="sub" style="font-size:12px;">Direct Growth</div></div>
          </div>
          <div style="text-align:center;margin-bottom:16px;">
            <div class="sub" style="font-size:12px;">Amount</div>
            <div><span style="font-size:32px;font-weight:700;">₹</span><input class="amount-input num" type="number" value="\${state.buyAmount}" oninput="state.buyAmount=Number(this.value)||0" /></div>
            <div style="height:2px;width:200px;background:var(--brand);margin:4px auto 12px;"></div>
            <div style="display:flex;justify-content:center;gap:8px;">
              \${[1000,2000,5000].map(v => \`<button class="chip" onclick="state.buyAmount=\${v};render()">\${fmtINR(v)}</button>\`).join('')}
            </div>
          </div>
          <div class="soft-card" style="font-size:12px;line-height:1.45;margin-bottom:14px;">
            🕒 Paid directly to ICCL (never held by Zerodha). Pay before 2:30 PM IST for today's (T+0) NAV; Demat credit by T+1/T+2.
          </div>
          <div class="card" style="margin-bottom:16px;font-size:12px;">
            <div class="between" style="margin-bottom:6px;"><span class="sub">Est. units at ₹\${f.nav.toFixed(2)} NAV</span><strong class="num">~\${est} units</strong></div>
            <div class="between"><span class="sub">Zerodha fee</span><strong>₹0 (Direct Plan)</strong></div>
          </div>
          <button class="btn-primary" onclick="confirmBuy('\${f.id}')">Pay \${fmtINR(state.buyAmount)} via Coin UPI</button>
        </div>
      </div>
    \`;
  }
  if (state.sheet.type === 'sip') {
    return \`
      <div class="sheet-backdrop" onclick="if(event.target===this)closeSheet()">
        <div class="sheet">
          <div class="between" style="margin-bottom:14px;"><strong>Create Monthly SIP</strong><button class="btn-text" style="color:var(--text);" onclick="closeSheet()">✕</button></div>
          <div class="soft-card" style="margin-bottom:16px;font-size:14px;"><strong>\${f.name}</strong><div class="sub" style="font-size:12px;margin-top:4px;">₹5,000 monthly on Day 5 with +10% Annual Step-Up via HDFC UPI Autopay.</div></div>
          <button class="btn-primary" onclick="confirmSIP('\${f.id}')">Schedule Monthly SIP</button>
        </div>
      </div>
    \`;
  }
  if (state.sheet.type === 'cdsl') {
    return \`
      <div class="sheet-backdrop" onclick="if(event.target===this)closeSheet()">
        <div class="sheet">
          <div class="between" style="margin-bottom:10px;"><strong>Authorise sale</strong><button class="btn-text" style="color:var(--text);" onclick="closeSheet()">✕</button></div>
          <img src="/assets/IllustCDSLSecurity" style="width:68px;height:68px;margin-bottom:8px;" />
          <h3 style="margin:0 0 6px;">Authorise these units</h3>
          <p class="sub" style="font-size:13px;margin:0 0 12px;">CDSL needs your 6-digit OTP before demat units can be redeemed. This page is run by CDSL (cdslindia.com).</p>
          <div class="search-box" style="margin-bottom:8px;"><input class="num" placeholder="Enter 6-digit CDSL OTP" value="\${state.cdslOtp}" oninput="state.cdslOtp=this.value" /></div>
          <button class="btn-text" style="padding-left:0;margin-bottom:14px;" onclick="state.cdslOtp='654321';render()">Autofill demo OTP (654321)</button>
          <button class="btn-primary" onclick="confirmRedeem('\${f.id}')">Authorise & Redeem</button>
        </div>
      </div>
    \`;
  }
  if (state.sheet.type === 'success') {
    return \`
      <div class="sheet-backdrop" onclick="closeSheet()">
        <div class="sheet" style="text-align:center;">
          <img src="/assets/\${state.sheet.img}" style="width:140px;height:140px;margin:10px auto;" />
          <h2 style="margin:6px 0;">\${state.sheet.title}</h2>
          <p class="sub" style="font-size:14px;margin:0 0 20px;">\${state.sheet.msg}</p>
          <button class="btn-primary" onclick="closeSheet()">Done</button>
        </div>
      </div>
    \`;
  }
  return '';
}

function renderTabBar() {
  const tabs = [
    ['home','Home','<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    ['investments','Investments','<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>'],
    ['discover','Discover','<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>'],
    ['account','Account','<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>']
  ];
  return '<div class="tabbar">' + tabs.map(([id,label,svg]) => \`
    <button class="tab-btn \${state.tab===id?'active':''}" onclick="setTab('\${id}')">
      <svg viewBox="0 0 24 24">\${svg}</svg><span>\${label}</span>
    </button>
  \`).join('') + '</div>';
}

window.go = s => { state.screen = s; render(); };
window.setSlide = i => { state.slide = i; render(); };
window.nextSlide = () => { state.slide = (state.slide + 1) % 3; render(); };
window.setTab = t => { state.tab = t; state.selectedFund = null; render(); };
window.setInvSeg = s => { state.invSeg = s; render(); };
window.openSIPs = () => { state.tab = 'investments'; state.invSeg = 'SIPs'; render(); };
window.setSearch = v => { state.search = v; render(); };
window.setCat = c => { state.category = state.category === c ? null : c; render(); };
window.openFund = id => { state.selectedFund = id; render(); };
window.closeFund = () => { state.selectedFund = null; render(); };
window.openSheet = (type, fundId) => { state.sheet = { type, fundId }; render(); };
window.closeSheet = () => { state.sheet = null; render(); };
window.toggleHide = () => { state.hideBalance = !state.hideBalance; render(); };
window.toggleDark = () => { state.dark = !state.dark; render(); };
window.toggleSIP = id => { const s = state.sips.find(x => x.id === id); if (s) s.status = s.status === 'Active' ? 'Paused' : 'Active'; render(); };
window.confirmBuy = id => {
  const f = fundById(id);
  const amt = Math.max(f.minLump, state.buyAmount);
  const u = amt / f.nav;
  const h = state.holdings.find(x => x.fundID === id);
  if (h) { h.units += u; h.invested += amt; } else { state.holdings.push({ fundID:id, units:u, avgNAV:f.nav, invested:amt }); }
  state.orders.unshift({ type:'BUY', fundName:f.name, amount:amt, status:'Allotted' });
  state.sheet = { type:'success', fundId:id, img:'IllustOrderSuccess', title:'Order placed', msg: fmtINR(amt) + ' in ' + f.name + '. Units allotted at applicable NAV.' };
  render();
};
window.confirmSIP = id => {
  const f = fundById(id);
  state.sips.unshift({ id:'s'+Date.now(), fundID:id, amount:5000, day:5, status:'Active', stepUp:10 });
  state.sheet = { type:'success', fundId:id, img:'IllustSIPStepUp', title:'SIP scheduled', msg: '₹5,000 monthly SIP scheduled for ' + f.name + ' with +10% Step-Up.' };
  render();
};
window.confirmRedeem = id => {
  const f = fundById(id);
  state.orders.unshift({ type:'REDEEM', fundName:f.name, amount:10000, status:'CDSL Authorised' });
  state.sheet = { type:'success', fundId:id, img:'IllustOrderSuccess', title:'Redemption authorised', msg: 'CDSL OTP verified. Proceeds will credit to HDFC Bank ending 4821 in T+2 days.' };
  render();
};

render();
</script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (url.startsWith('/assets/')) {
    const key = url.slice('/assets/'.length);
    const file = findAssetFile(key);
    if (!file) { res.writeHead(404); res.end('Not found'); return; }
    const ext = path.extname(file);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'public, max-age=3600' });
    fs.createReadStream(file).pipe(res);
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(HTML);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Coin by Zerodha Wi-Fi Preview live at http://172.16.144.99:${PORT}`);
});

