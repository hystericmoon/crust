/*
 * Tidemark, the made-up budgeting app of the Launch template: its screens as
 * plain HTML, drawn for Crust (original work, no real bank or company).
 * One small system: Geist, ink on white, green for what is yours. The
 * amounts add up, and agree with each other across every screen:
 *   December: in 4,200 = tax 1,050 (25%) + savings 420 (10%) + bills 890 + yours 1,840.
 *   2026: in 48,200; tax 12,050; savings 4,820.
 */
/* global window, document */
(() => {
  const css = `
  :root { --ink:#111214; --muted:#585c62; --line:#e5e5e1; --soft:#f3f3f1; --bg:#e9e9e4; --green:#0f6b4f; --mint:#e3f0ea; --late:#9a3b12; --peach:#f8e9e0; --sav:#8fbaa8; --bill:#c6cacd; }
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Geist,sans-serif;color:var(--ink);background:var(--bg);overflow:hidden;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}
  .stage{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden}
  .mono{font-family:'Geist Mono',monospace;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
  .row{display:flex;align-items:center;justify-content:space-between;gap:12px}
  .card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:20px}
  .win{position:absolute;background:#fff;border-radius:14px;box-shadow:0 1px 2px #0000000d,0 18px 50px -12px #14161a2e;overflow:hidden;border:1px solid #dcdcd7}
  .big{font-size:64px;font-weight:500;letter-spacing:-.045em;line-height:1}
  .h{font-size:20px;font-weight:600;letter-spacing:-.02em}
  .m{color:var(--muted)}
  .tag{display:inline-block;font-size:11.5px;font-weight:500;padding:3px 8px;border-radius:5px;background:var(--soft);color:var(--muted);white-space:nowrap}
  .tag.g{background:var(--mint);color:var(--green)} .tag.l{background:var(--peach);color:var(--late)}
  .bar{display:flex;gap:3px;height:12px}.bar i{display:block;border-radius:3px}
  .dot{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:9px}
  .list>div{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
  .list b{font-weight:500}
  .list.tight>div{padding:10px 0}
  .btn{display:inline-block;font-size:13px;font-weight:500;border-radius:4px;padding:8px 14px;border:1px solid var(--ink)} .btn.p{background:var(--ink);color:#fff}
  `;
  const logo = (s = 22) => `<span style="display:inline-flex;align-items:center;gap:8px;font-weight:600;letter-spacing:-.02em;font-size:${s * 0.82}px"><svg width="${s}" height="${s}" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#111214"/><path d="M5 9h14M5 14c2.3-2 4.7-2 7 0s4.7 2 7 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>Tidemark</span>`;
  const split = `<div class="bar"><i style="flex:1840;background:var(--green)"></i><i style="flex:1050;background:var(--ink)"></i><i style="flex:420;background:var(--sav)"></i><i style="flex:890;background:var(--bill)"></i></div>`;
  const line = (color, label, value) => `<div><span><span class="dot" style="background:${color}"></span>${label}</span><b>${value}</b></div>`;
  const breakdown = `<div class="list">${line("var(--bill)", "Money in", "€4,200").replace('<span class="dot" style="background:var(--bill)"></span>', "")}${line("var(--ink)", "Tax, 25%", "−€1,050")}${line("var(--sav)", "Savings, 10%", "−€420")}${line("var(--bill)", "Bills", "−€890")}${line("var(--green)", "<b>Yours</b>", "€1,840")}</div>`;
  const invoice = (who, no, sum, note, tag) => `<div><span><b>${who}</b><br><span class="m" style="font-size:.86em">${no} · ${note}</span></span><span style="text-align:right"><b>${sum}</b><br>${tag}</span></div>`;
  const late = `${invoice("Atlas Garden Design", "INV-0144", "€780", "due 8 Dec", '<span class="tag l">14 days late</span>')}${invoice("Nordlight Films", "INV-0145", "€1,320", "due 15 Dec", '<span class="tag l">7 days late</span>')}${invoice("Fernwood Studio", "INV-0146", "€600", "due 5 Jan", '<span class="tag">Not due yet</span>')}`;
  const nav = (on) => `<div style="width:208px;border-right:1px solid var(--line);background:#fafaf8;padding:22px 14px;display:flex;flex-direction:column;gap:3px;flex:none"><div style="padding:0 10px 22px">${logo()}</div>${["Overview", "Invoices", "Tax", "Accounts", "Year", "Shared view"].map((n) => `<div style="padding:9px 10px;border-radius:6px;font-size:14px;${n === on ? "background:var(--ink);color:#fff;font-weight:500" : "color:var(--muted)"}">${n}</div>`).join("")}<div style="margin-top:auto;padding:0 10px" class="mono">Synced 03:10</div></div>`;
  const app = (on, body) => `<div class="win" style="left:36px;top:36px;right:36px;bottom:36px;display:flex">${nav(on)}<div style="flex:1;padding:30px 34px;min-width:0">${body}</div></div>`;
  const head = (title, right = "") => `<div class="row" style="margin-bottom:22px"><div style="font-size:28px;font-weight:500;letter-spacing:-.03em">${title}</div>${right}</div>`;

  // name: [width, height, design width, html]
  const S = {};

  S["one-number"] = [1440, 1920, 480, `
    <div style="position:absolute;left:45px;top:30px;width:390px;height:720px;border-radius:58px 58px 0 0;background:#17181b;padding:10px 10px 0;box-shadow:0 30px 60px -20px #14161a55,0 0 0 1px #000">
      <div style="height:100%;background:#fff;border-radius:49px 49px 0 0;overflow:hidden;padding:0 24px">
        <div class="row" style="height:50px;font-size:14px;font-weight:600;padding:4px 8px 0"><span>09:41</span><i style="position:absolute;left:50%;margin-left:-52px;top:20px;width:104px;height:30px;border-radius:20px;background:#17181b"></i><span style="display:flex;gap:6px;align-items:center"><svg width="18" height="11"><path d="M0 8h3v3H0zM5 5h3v6H5zM10 2h3v9h-3zM15 0h3v11h-3z" fill="#111214"/></svg><svg width="25" height="12"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="#111214" opacity=".4"/><rect x="2" y="2" width="15" height="8" rx="2" fill="#111214"/><rect x="23" y="4" width="2" height="4" rx="1" fill="#111214" opacity=".4"/></svg></span></div>
        <div class="row" style="padding:8px 0 18px">${logo(24)}<span class="mono">December</span></div>
        <div style="font-size:17px;color:var(--muted)">Yours to spend this month</div>
        <div class="big" style="font-size:88px;color:var(--green);margin:6px 0 4px">€1,840</div>
        <div class="m" style="font-size:13px;margin-bottom:16px">After tax, savings and bills</div>
        ${split}
        <div class="list tight" style="font-size:16px;margin-top:12px">${breakdown.slice('<div class="list">'.length, -6)}</div>
        <div style="margin-top:14px;background:var(--soft);border-radius:12px;padding:14px 16px" class="row"><span style="font-size:14px"><b style="font-weight:600">€2,700 on its way</b><br><span class="m">3 invoices not paid yet</span></span><span style="font-size:20px">→</span></div>
      </div>
    </div>`];

  S["desk-overview"] = [1920, 1280, 1280, app("Overview", `
    ${head("December", '<span class="btn p">New invoice</span>')}
    <div style="display:grid;grid-template-columns:1.05fr 1fr;gap:18px">
      <div class="card" style="padding:24px"><div class="m" style="font-size:15px">Yours to spend this month</div><div class="big" style="font-size:76px;color:var(--green);margin:8px 0 18px">€1,840</div>${split}<div style="font-size:14px;margin-top:12px">${breakdown}</div></div>
      <div style="display:flex;flex-direction:column;gap:18px">
        <div class="card"><div class="row"><span class="h">Waiting to be paid</span><b style="font-weight:500">€2,700</b></div><div class="list" style="font-size:14px;margin-top:10px">${late}</div></div>
        <div class="card" style="flex:1"><div class="row"><span class="m" style="font-size:14px">Tax set aside in 2026</span><span class="tag g">Up to date</span></div><div class="big" style="font-size:44px;margin-top:12px">€12,050</div><div class="m" style="font-size:13px;margin-top:8px">25% of every payment since January</div></div>
      </div>
    </div>
    <div class="card" style="margin-top:18px">
      <div class="row"><span class="h">Paid in December</span><b style="font-weight:500">€4,200</b></div>
      <div class="list" style="font-size:14px;margin-top:10px">${[["Marlow Press", "INV-0143 · 15 Dec", "€1,440"], ["Kettle &amp; Co", "INV-0142 · 9 Dec", "€960"], ["Fernwood Studio", "INV-0141 · 3 Dec", "€1,800"]].map(([w, n, v]) => `<div><span style="width:220px"><b>${w}</b></span><span class="m" style="flex:1">${n}</span><span class="tag g">Paid</span><b style="width:70px;text-align:right">${v}</b></div>`).join("")}</div>
    </div>`)];

  const share = (c, label, pct, sum, w) => `<div style="padding:13px 0;border-top:1px solid var(--line)"><div class="row" style="font-size:16px"><span>${label} <span class="m">${pct}</span></span><b style="font-weight:600">${sum}</b></div><div style="height:8px;border-radius:4px;background:var(--soft);margin-top:9px"><div style="height:8px;width:${w}%;border-radius:4px;background:${c}"></div></div></div>`;
  S["tax-aside"] = [1920, 1280, 720, `
    <div class="win" style="left:40px;top:42px;width:400px;padding:26px">
      <div class="row"><span class="mono">Payment received</span><span class="tag g">15 Dec</span></div>
      <div class="big" style="font-size:54px;margin:16px 0 4px">€1,440</div>
      <div class="m" style="font-size:14px;margin-bottom:18px">Marlow Press · INV-0143</div>
      ${share("var(--ink)", "Tax", "25%", "€360", 25)}${share("var(--sav)", "Savings", "10%", "€144", 10)}${share("var(--green)", "Yours, before bills", "", "€936", 65)}
    </div>
    <div class="win" style="left:464px;top:80px;width:216px;padding:22px">
      <div class="mono">Tax pot, 2026</div><div class="big" style="font-size:38px;margin:14px 0 6px">€12,050</div><div class="m" style="font-size:13px">€360 added today</div>
    </div>
    <div class="win" style="left:464px;top:238px;width:216px;padding:22px">
      <div class="mono" style="margin-bottom:14px">Your split</div>
      ${[["Tax", 25], ["Savings", 10]].map(([n, v]) => `<div class="row" style="font-size:14px"><span>${n}</span><b>${v}%</b></div><div style="position:relative;height:4px;background:var(--line);border-radius:2px;margin:10px 0 20px"><i style="position:absolute;left:0;height:4px;width:${v * 2}%;background:var(--ink)"></i><i style="position:absolute;left:${v * 2}%;top:-6px;margin-left:-8px;width:16px;height:16px;border-radius:9px;background:#fff;border:2px solid var(--ink)"></i></div>`).join("")}
      <div class="m" style="font-size:12px">Remembered for every payment.</div>
    </div>`];

  const move = (what, when, sum, plus) => `<div><span><b>${what}</b><br><span class="m" style="font-size:12px">${when}</span></span><b style="${plus ? "color:var(--green)" : ""}">${sum}</b></div>`;
  S["bank-sync"] = [1920, 1280, 720, `
    <div class="win" style="left:40px;top:40px;width:290px;height:400px;padding:24px">
      <div class="row" style="margin-bottom:18px"><span class="h">Accounts</span><span class="tag g">Read-only</span></div>
      ${[["Business account", "•• 4021", "€6,318.40"], ["Tax and savings", "•• 7790", "€16,870.00"]].map(([n, a, v]) => `<div class="card" style="margin-bottom:12px;padding:16px"><div class="row" style="font-size:13px"><b style="font-weight:600">${n}</b><span class="m">${a}</span></div><div style="font-size:28px;font-weight:500;letter-spacing:-.03em;margin-top:10px">${v}</div><div class="m" style="font-size:12px;margin-top:6px">Synced today at 03:10</div></div>`).join("")}
      <div style="border:1px dashed #b9bbb6;border-radius:12px;padding:13px;text-align:center;font-size:13px" class="m">+ Connect another account</div>
    </div>
    <div class="win" style="left:350px;top:50px;width:330px;height:380px;padding:22px 24px">
      <div class="h" style="margin-bottom:12px">December, matched</div>
      <div class="list" style="font-size:13px">${move("Marlow Press", "15 Dec · INV-0143", "+€1,440", 1)}${move("Kettle & Co", "9 Dec · INV-0142", "+€960", 1)}${move("Health insurance", "5 Dec · bill", "−€168")}${move("Fernwood Studio", "3 Dec · INV-0141", "+€1,800", 1)}${move("Desk rent", "1 Dec · bill", "−€420")}</div>
    </div>`];

  S["invoices"] = [1920, 1280, 720, `
    <div class="win" style="left:28px;top:36px;width:404px;height:408px;padding:22px 24px">
      <div class="row" style="margin-bottom:14px"><span class="h">Invoices</span><span class="btn p" style="font-size:12px;padding:6px 11px">New invoice</span></div>
      <div class="list" style="font-size:13.5px">${late}${invoice("Marlow Press", "INV-0143", "€1,440", "paid 15 Dec", '<span class="tag g">Paid</span>')}${invoice("Kettle &amp; Co", "INV-0142", "€960", "paid 9 Dec", '<span class="tag g">Paid</span>')}</div>
    </div>
    <div class="win" style="left:448px;top:92px;width:244px;padding:22px;box-shadow:0 24px 60px -14px #14161a44">
      <div class="mono" style="margin-bottom:14px">Reminders · INV-0144</div>
      ${[["Day 7", "Sent 15 Dec"], ["Day 14", "Sent today, 22 Dec"]].map(([d, t]) => `<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;font-size:13px"><span style="width:18px;height:18px;border-radius:9px;background:var(--green);color:#fff;display:grid;place-items:center;font-size:11px">✓</span><b style="font-weight:600;width:46px">${d}</b><span class="m">${t}</span></div>`).join("")}
      <div style="background:var(--soft);border-radius:10px;padding:14px;font-size:12.5px;line-height:1.55;margin-top:14px">Hello, a gentle note that INV-0144 for €780 was due on 8 December. Could you let me know when to expect it? Thank you.</div>
    </div>`];

  const months = [3100, 3600, 4450, 3900, 4800, 4100, 3300, 2700, 4600, 5050, 4400, 4200];
  S["year-view"] = [1920, 1200, 1280, app("Year", `
    ${head("2026 so far", '<span class="btn">Export CSV</span>')}
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:18px">${[["Money in", "€48,200", "12 months"], ["Set aside for tax", "€12,050", "25% of money in"], ["Saved", "€4,820", "10% of money in"]].map(([l, v, s]) => `<div class="card"><div class="m" style="font-size:14px">${l}</div><div class="big" style="font-size:46px;margin:10px 0 6px">${v}</div><div class="m" style="font-size:13px">${s}</div></div>`).join("")}</div>
    <div class="card" style="padding:24px 24px 18px">
      <div class="row" style="font-size:13px;margin-bottom:20px"><b style="font-weight:600;font-size:16px">Month by month</b><span class="m"><span class="dot" style="background:var(--green)"></span>Money in, after tax&nbsp;&nbsp;&nbsp;<span class="dot" style="background:var(--ink)"></span>Tax</span></div>
      <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:18px;align-items:end;height:330px">${months.map((v, i) => `<div style="text-align:center"><div style="font-size:12px;font-weight:500;margin-bottom:7px">€${v.toLocaleString("en-GB")}</div><div style="height:${(v / 5050) * 270}px;border-radius:5px;overflow:hidden;background:var(--green)"><div style="height:25%;background:var(--ink)"></div></div><div class="mono" style="margin-top:9px">${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[i]}</div></div>`).join("")}</div>
    </div>`)];

  const note = (top, title, text, time) => `<div style="position:absolute;left:210px;width:540px;top:${top}px;background:#fffffff5;border-radius:18px;padding:18px 20px;display:flex;gap:15px;align-items:center;box-shadow:0 20px 40px -18px #00000080"><svg width="44" height="44" viewBox="0 0 24 24" style="flex:none"><rect width="24" height="24" rx="6" fill="#111214"/><path d="M5 9h14M5 14c2.3-2 4.7-2 7 0s4.7 2 7 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg><div style="flex:1"><div class="row" style="font-size:13px" ><span class="mono">Tidemark</span><span class="m">${time}</span></div><div style="font-size:19px;font-weight:600;letter-spacing:-.015em;margin-top:4px">${title}</div><div class="m" style="font-size:15px;margin-top:2px">${text}</div></div></div>`;
  S["post-overnight"] = [1920, 1080, 960, `
    <div style="position:absolute;inset:0;background:linear-gradient(160deg,#16211f,#21483b 62%,#4d7a63)"></div>
    <div style="position:absolute;top:30px;left:0;right:0;text-align:center;color:#fff"><div style="font-size:17px;opacity:.85">Thursday 3 December</div><div style="font-size:104px;font-weight:400;letter-spacing:-.05em;line-height:1.1">07:12</div></div>
    ${note(200, "Fernwood Studio paid €1,800", "INV-0141 is marked as paid.", "03:10")}
    ${note(311, "Your tax pot grew by €450", "25% of the payment, set aside.", "03:10")}
    ${note(422, "Invoices are up to date", "Synced while you slept.", "03:11").replace("top:422px", "top:422px;opacity:.82")}`];

  S["post-shared"] = [1920, 1080, 960, `
    <div class="win" style="left:40px;top:40px;width:516px;height:460px">
      <div style="background:var(--ink);color:#fff;font-size:13px;padding:11px 24px" class="row"><span>Shared view · you can look, not edit</span><span style="opacity:.7">Read-only</span></div>
      <div style="padding:26px 30px">
        <div class="h" style="margin-bottom:18px">July to September 2026</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:22px">${[["Money in", "€10,600"], ["Tax", "€2,650"], ["Savings", "€1,060"]].map(([l, v]) => `<div class="card" style="padding:14px"><div class="m" style="font-size:12px">${l}</div><div style="font-size:26px;font-weight:500;letter-spacing:-.03em;margin-top:6px">${v}</div></div>`).join("")}</div>
        <div class="list" style="font-size:14px">${[["July", "€3,300"], ["August", "€2,700"], ["September", "€4,600"]].map(([m, v]) => `<div><span>${m}</span><b>${v}</b></div>`).join("")}</div>
        <div style="margin-top:16px"><span class="btn">Download PDF</span></div>
      </div>
    </div>
    <div class="win" style="left:576px;top:150px;width:344px;padding:26px;box-shadow:0 24px 60px -14px #14161a44">
      <div class="h" style="margin-bottom:8px">Share with your accountant</div>
      <div class="m" style="font-size:13.5px;line-height:1.5;margin-bottom:18px">Anyone with the link can look. Switch it off any time.</div>
      <div style="border:1px solid var(--line);border-radius:6px;padding:11px 12px;font:12.5px 'Geist Mono',monospace" class="row"><span>tidemark.example/v/7Q4K</span><b style="font:600 12px Geist">Copy</b></div>
      <div class="row" style="margin-top:18px;font-size:14px"><b style="font-weight:600">Link is on</b><span style="width:46px;height:26px;border-radius:13px;background:var(--green);position:relative"><i style="position:absolute;right:3px;top:3px;width:20px;height:20px;border-radius:10px;background:#fff"></i></span></div>
    </div>`];

  S["post-currency"] = [1920, 1080, 960, `
    <div class="win" style="left:200px;top:44px;width:560px;height:520px;padding:32px 36px">
      <div class="row"><div><div class="mono">New invoice</div><div class="h" style="margin-top:6px">INV-0121 · Hollow Oak Press</div></div><div style="display:flex;border:1px solid var(--ink);border-radius:5px;overflow:hidden;font-size:16px">${["€", "£", "$"].map((c) => `<span style="padding:7px 16px;${c === "£" ? "background:var(--ink);color:#fff" : ""}">${c}</span>`).join("")}</div></div>
      <div class="list" style="font-size:15px;margin-top:26px"><div><span>Cover illustration</span><b>£850.00</b></div><div><span>Two spot drawings</span><b>£350.00</b></div></div>
      <div class="row" style="border-top:2px solid var(--ink);padding-top:18px;margin-top:2px;align-items:flex-end"><span style="font-size:15px">Total</span><span class="big" style="font-size:52px">£1,200.00</span></div>
      <div style="margin-top:24px;background:var(--mint);border-radius:10px;padding:16px 18px"><div class="row" style="font-size:15px;color:var(--green)"><b style="font-weight:600">In your totals</b><b style="font-weight:600;font-size:22px">€1,398.00</b></div><div class="m" style="font-size:12.5px;margin-top:6px">Rate used: £1 = €1.1650, 19 August 2026</div></div>
    </div>`];

  window.screens = Object.fromEntries(Object.entries(S).map(([n, [w, h]]) => [n, [w, h]]));
  window.show = (name) => {
    const [w, h, dw, html] = S[name];
    document.body.innerHTML = `<style>${css}</style><div class="stage" style="width:${dw}px;height:${(dw * h) / w}px;transform:scale(${w / dw})">${html}</div>`;
    document.body.style.width = `${w}px`;
    document.body.style.height = `${h}px`;
  };
})();
