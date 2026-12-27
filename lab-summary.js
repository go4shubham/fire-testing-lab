// Three-point summary of the FIRE Testing Lab, shared by testing.html and the FIRE dashboard (index.html).
// Reads window.FIRE_ARENA (live paper accounts) and window.FIRE_ROLLING (rolling backtests on real prices).
window.FIRE_LAB_SUMMARY = function () {
  var A = window.FIRE_ARENA, R = window.FIRE_ROLLING;
  if (!A) return [];
  function pct(v) { return (v > 0 ? "+" : "") + (v * 100).toFixed(1) + "%"; }
  function usd(v) { return "$" + Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var book = A.accounts.filter(function (a) { return a.book === "book"; });
  var tot = book.reduce(function (s, a) { return s + a.equity; }, 0), start = book.length * A.start_each;
  var closed = book.reduce(function (s, a) { return s + a.n_trades; }, 0);
  var open = [];
  A.accounts.forEach(function (a) { a.positions.forEach(function (p) { var m = p.match(/^(\w+) (LONG|SHORT) ([\d.]+)x/); if (m) open.push(a.id + " " + m[2].toLowerCase() + " " + m[1] + " at " + m[3] + "x"); }); });
  var hours = (Date.parse(A.updated.replace(" ", "T") + "Z") - Date.parse(A.started.replace(" ", "T") + "Z")) / 3600000;
  var b1 = "The $" + start.toLocaleString() + " paper book is at " + usd(tot) + " (" + pct(tot / start - 1) + ") after " + hours.toFixed(0) + " hours: " +
    closed + " closed trade" + (closed === 1 ? "" : "s") + ", " + open.length + " open position" + (open.length === 1 ? "" : "s") + (open.length ? " (" + open.slice(0, 4).join(", ") + ")" : "") + ".";
  var b2 = "";
  if (R) {
    var yr = Object.keys(R.accounts).filter(function (k) { return R.accounts[k]["365"] && k !== "A3"; })
      .map(function (k) { return [k, R.accounts[k]["365"]]; }).sort(function (x, y) { return y[1].ret - x[1].ret; });
    var lead = R.accounts.A6 && R.accounts.A6["365"];
    if (yr.length) b2 = "Rolling backtest on real prices, last 12 months: best " + yr[0][0] + " at " + pct(yr[0][1].ret) + " (worst fall " + pct(yr[0][1].mdd) +
      ", average leverage " + (yr[0][1].avg_lev ? yr[0][1].avg_lev.toFixed(2) + "x" : "n/a") + ")" + (lead ? "; the lead A6 made " + pct(lead.ret) + " at " + (lead.avg_lev ? lead.avg_lev.toFixed(2) : "1.00") + "x average leverage" : "") + ".";
  }
  var now = new Date(), next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  var mins = Math.max(0, Math.round((next - now) / 60000));
  var b3 = "Next decision point: the daily close at 00:00 UTC (05:30 IST), in " + Math.floor(mins / 60) + "h " + (mins % 60) + "m. The daily strategies act only then, about 1 to 3 trades a month each, so the book moves in steps, not every hour.";
  return [b1, b2, b3].filter(Boolean);
};
