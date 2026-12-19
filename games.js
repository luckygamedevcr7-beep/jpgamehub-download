(function () {
  var J = window.JP, grid = document.getElementById("grid"), cats = document.getElementById("cats"), q = document.getElementById("q"), count = document.getElementById("count");
  var all = [], cat = "All";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function val(v) {
    if (!v) return null;
    if ("stringValue" in v) return v.stringValue; if ("integerValue" in v) return +v.integerValue; if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue; if ("timestampValue" in v) return v.timestampValue; if ("nullValue" in v) return null;
    if ("mapValue" in v) { var o = {}, f = v.mapValue.fields || {}; for (var k in f) o[k] = val(f[k]); return o; }
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(val);
    return null;
  }
  function safeImg(u) { return /^(https:\/\/|data:image\/)/.test(u || "") ? u : "assets/app-icon.png"; }
  function compact(n) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : String(n); }
  function skeleton() { grid.innerHTML = '<div class="sk"></div>'.repeat(8); }
  function message(t, s) { grid.innerHTML = '<div class="msg"><b>' + t + '</b>' + s + '</div>'; count.textContent = ""; }
  function draw() {
    var term = q.value.trim().toLowerCase();
    var list = all.filter(function (g) { return (cat === "All" || g.category === cat) && (!term || (g.title + " " + g.devName).toLowerCase().indexOf(term) > -1); });
    if (!list.length) return message(all.length ? "No match" : "No games yet", all.length ? "Try another search or category." : "Developers are getting ready. Check back soon, or open the app.");
    grid.innerHTML = list.map(function (g) {
      return '<a class="g rv in" href="' + esc(J.APP_URL) + '#/game/' + encodeURIComponent(g.id) + '" target="_blank" rel="noopener"><img loading="lazy" src="' + esc(safeImg(g.iconUrl)) + '" alt=""><div><h3>' + esc(g.title) + '</h3><small>' + esc(g.devName) + ' &middot; ' + esc(g.category) + '</small><div class="row"><span><b>&#9733; ' + (g.ratingCount ? (+g.ratingAvg).toFixed(1) : "New") + '</b></span><span>' + compact(g.downloads) + ' downloads</span></div></div></a>';
    }).join("");
    count.textContent = list.length + " game" + (list.length === 1 ? "" : "s") + " shown";
  }
  function drawCats() {
    var names = ["All"]; all.forEach(function (g) { if (g.category && names.indexOf(g.category) < 0) names.push(g.category); });
    cats.innerHTML = names.map(function (c) { return '<button class="' + (c === cat ? "on" : "") + '" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join("");
  }
  cats.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; cat = b.dataset.c; drawCats(); draw(); });
  q.addEventListener("input", draw);

  skeleton();
  var url = "https://firestore.googleapis.com/v1/projects/" + J.FIREBASE_PROJECT + "/databases/(default)/documents:runQuery?key=" + encodeURIComponent(J.FIREBASE_KEY);
  var body = { structuredQuery: { from: [{ collectionId: "games" }], orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }], limit: 100 } };
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (rows) {
      all = rows.filter(function (r) { return r.document; }).map(function (r) {
        var f = r.document.fields || {}, g = { id: r.document.name.split("/").pop() };
        for (var k in f) g[k] = val(f[k]); return g;
      }).filter(function (g) { return !g.hidden && g.title; });
      drawCats(); draw();
    })
    .catch(function (e) {
      console.error(e);
      message("Games could not load", 'Please try again in a moment, or <a href="' + esc(J.APP_URL) + '" style="color:var(--gold-hi);text-decoration:underline">open the app</a> to browse games.');
    });
})();
