// ── EsaSim block ──────────────────────────────────────────────────────
// Your meshes: see, download, delete (ws-your-meshes-see-download-delete) · version 3 · view, JavaScript: function render(ctx)
// Every mesh the runs made, kept across runs: a shaded preview, its size, downloads in each format, a large view, trash with Undo
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   glb         Files (glb)               GLB · optional · The meshes as GLB
//   exports     Files (obj, stl, ply)     Other formats · optional · OBJ, STL, PLY copies
//   previews    Files (png)               Previews · optional · <name>_preview.png
//   table       Table (csv)               Details · optional · models.csv
//   live        Stream                    Status · optional · The generator's telemetry (mesh_status)
// Settings ctx.params.key
//   (none)
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Your meshes: every mesh the runs made, newest first, kept across runs: a shaded preview, the model and its size
 * (vertices, faces, colour), and downloads in each format made (GLB, OBJ, STL, PLY). Click a preview to see it large with
 * its details (arrows to move); trash the ones you don't want (Undo). Deleted meshes stay hidden (kept with the view).
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230);
  try { if (ctx.keepAcrossRuns) ctx.keepAcrossRuns(); } catch (e) {}
  try { if (window.__meshGallery) window.__meshGallery.dispose(); } catch (e) {}
  var timers = [], alive = true;
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var ACC = 'linear-gradient(135deg,#38bdf8,#2563eb)';
  var EXTS = ['glb', 'obj', 'stl', 'ply'];
  // finishes for the meshes without colours of their own, in the 3D view and the large view: [key, label, colour, metal, rough]
  var FIN = [['satin', 'Satin grey', '#6f747c', 0.85, 0.42], ['graphite', 'Graphite', '#3b3f46', 0.8, 0.45], ['steel', 'Steel', '#9aa1aa', 0.9, 0.3],
    ['gold', 'Gold', '#d4a845', 1, 0.28], ['copper', 'Copper', '#b87348', 1, 0.35], ['clay', 'Clay', '#cfc8bd', 0, 0.85], ['blue', 'Blue', '#2f62c8', 0.15, 0.4],
    ['own', 'As in the file', null, null, null]];
  var MIME = { glb: 'model/gltf-binary', obj: 'text/plain', stl: 'model/stl', ply: 'application/octet-stream' };
  var I = {
    dl: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    bin: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    l: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    r: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    cube: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>'
  };
  var css = '<style>'
    + '.mg{position:relative;display:flex;flex-direction:column;height:100%;min-height:360px;overflow:hidden;border-radius:14px;font:14px/1.45 ' + FONT + ';color:#0f1b33;background:#f2f5fb}'
    + '.mg *{box-sizing:border-box}'
    + '.mg-head{display:flex;align-items:center;gap:10px;padding:14px 16px;color:#fff;background:radial-gradient(40% 160% at 50% -40%,#7dd3fc 0%,rgba(56,168,245,.5) 40%,rgba(20,70,170,0) 80%),linear-gradient(180deg,#0b2c74,#051640)}'
    + '.mg-head b{font-size:16px}.mg-head span{font-size:12px;opacity:.9}'
    + '.mg-fin{margin-left:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}.mg-fin small{font-size:11.5px;opacity:.85;margin-right:2px}'
    + '.mg-sw{width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.35);cursor:pointer;padding:0;box-shadow:inset 0 -4px 8px rgba(0,0,0,.35),inset 0 3px 6px rgba(255,255,255,.35)}'
    + '.mg-sw.on{border-color:#fff;box-shadow:0 0 0 2px #38bdf8,inset 0 -4px 8px rgba(0,0,0,.35),inset 0 3px 6px rgba(255,255,255,.35)}'
    + '.mg-sw.own{background:conic-gradient(#e94f4f,#f2c14e,#4fc36b,#3d8ef0,#a35be0,#e94f4f)}'
    + '.mg-cust{position:relative;width:22px;height:22px;border-radius:50%;overflow:hidden;border:2px dashed rgba(255,255,255,.6);cursor:pointer}.mg-cust.on{border-style:solid;border-color:#fff;box-shadow:0 0 0 2px #38bdf8}'
    + '.mg-cust input{position:absolute;inset:-6px;width:40px;height:40px;border:0;padding:0;cursor:pointer;opacity:0}'
    + '.mg-grid{flex:1;overflow:auto;padding:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;align-content:start}'
    + '.mg-card{position:relative;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 6px 20px rgba(10,30,80,.16),0 1px 3px rgba(10,30,80,.12);display:flex;flex-direction:column;animation:mg-in .35s ease}'
    + '@keyframes mg-in{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}'
    + '.mg-pic{display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:radial-gradient(60% 70% at 50% 35%,#ffffff,#e3eaf6);cursor:pointer}.mg-card.sel{box-shadow:0 0 0 2px #38bdf8,0 6px 20px rgba(10,30,80,.2)}.mg-in3d{position:absolute;top:8px;right:8px;font:700 10.5px ' + FONT + ';color:#fff;background:rgba(0,10,40,.6);border-radius:999px;padding:2px 8px}'
    + '.mg-3d{position:absolute;inset:0;cursor:grab}.mg-3d canvas{display:block;width:100%;height:100%;border-radius:12px}.mg-3dmsg{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font-size:12px;color:#fff;background:rgba(0,10,40,.55);border-radius:999px;padding:4px 12px;pointer-events:none}'
    + '.mg-body{padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px}'
    + '.mg-title{display:flex;align-items:center;gap:6px}.mg-title b{flex:1;min-width:0;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mg-meta{font-size:11.5px;color:#52627e;line-height:1.35}'
    + '.mg-dls{display:flex;gap:5px;flex-wrap:wrap}'
    + '.mg-dl{display:inline-flex;align-items:center;gap:4px;border:1px solid #d5dded;background:#fff;color:#1d3a6e;border-radius:8px;padding:4px 8px;font:700 11.5px ' + FONT + ';cursor:pointer}.mg-dl:hover{border-color:#2563eb;color:#2563eb}.mg-dl.glb{background:' + ACC + ';border-color:transparent;color:#fff}.mg-dl:disabled{opacity:.5;cursor:default}'
    + '.mg-b{width:30px;height:30px;border-radius:9px;border:0;background:transparent;color:#52627e;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}.mg-b:hover{background:#ffe4e8;color:#c8204a}'
    + '.mg-num{position:absolute;top:8px;left:8px;font:700 11px ' + FONT + ';color:#fff;background:rgba(0,10,40,.5);border-radius:999px;padding:2px 8px}'
    + '.mg-new{position:absolute;top:8px;right:8px;font:700 10.5px ' + FONT + ';color:#fff;background:' + ACC + ';border-radius:999px;padding:2px 8px}'
    + '.mg-ph .mg-pic{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;text-align:center;padding:12px;cursor:default;'
    + 'background:linear-gradient(120deg,#0b2c74,#2563eb,#38bdf8,#0b2c74);background-size:300% 300%;animation:mg-flow 4s ease infinite}'
    + '@keyframes mg-flow{0%{background-position:0 50%}50%{background-position:100% 50%}100%{background-position:0 50%}}'
    + '.mg-ph b{font-size:14px}.mg-ph small{font-size:11.5px;opacity:.92;max-width:90%}.mg-pp{width:70%;height:5px;border-radius:5px;background:rgba(255,255,255,.3);overflow:hidden}.mg-pp>div{height:100%;background:#fff;border-radius:5px;transition:width .4s}'
    + '.mg-empty{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6px;padding:60px 20px;color:#52627e}.mg-empty b{font-size:16px;color:#0f1b33}'
    + '.mg-toast{position:absolute;left:50%;bottom:16px;transform:translate(-50%,30px);opacity:0;pointer-events:none;transition:all .25s;display:flex;align-items:center;gap:12px;background:#0f1b33;color:#fff;border-radius:999px;padding:8px 10px 8px 16px;font-size:13px;box-shadow:0 10px 30px rgba(0,10,40,.35);z-index:6}'
    + '.mg-toast.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}.mg-toast button{border:0;border-radius:999px;padding:6px 12px;font:700 12.5px ' + FONT + ';color:#fff;background:' + ACC + ';cursor:pointer}'
    + '.mg-lb{position:absolute;inset:0;z-index:5;background:radial-gradient(60% 60% at 50% 20%,#123a8a,#04102e 70%);display:none;flex-direction:column}.mg-lb.on{display:flex}'
    + '.mg-lbt{display:flex;align-items:center;gap:8px;padding:10px 12px;color:#fff}.mg-lbt .t{flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.mg-lbt .mg-b{color:#fff}.mg-lbt .mg-b:hover{background:rgba(255,255,255,.15);color:#fff}'
    + '.mg-lbm{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;padding:0 56px}.mg-lbm img{max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;background:radial-gradient(60% 70% at 50% 35%,#ffffff,#dbe5f5)}'
    + '.mg-nav{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}.mg-nav:hover{background:rgba(255,255,255,.28)}.mg-nav.l{left:8px}.mg-nav.r{right:8px}.mg-nav:disabled{opacity:.25;cursor:default}'
    + '.mg-lbd{padding:10px 16px 14px;color:rgba(255,255,255,.9);font-size:12.5px;display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center}'
    + '.mg-lbd .mg-dl{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.3);color:#fff}.mg-lbd .mg-dl.glb{background:' + ACC + '}'
    // dark mode
    + '.mg.dk{background:var(--bg,#14151b);color:var(--ink,#e7e5ef)}'
    + '.mg.dk .mg-head{background:radial-gradient(40% 160% at 50% -40%,#3f8fc4 0%,rgba(31,95,168,.45) 40%,rgba(10,40,110,0) 80%),linear-gradient(180deg,#071c4c,#030c26)}'
    + '.mg.dk .mg-card{background:var(--panel,#1d1e26);box-shadow:0 0 0 1px rgba(100,170,255,.14),0 0 22px rgba(56,140,248,.22)}'
    + '.mg.dk .mg-pic{background:radial-gradient(60% 70% at 50% 35%,#2a3550,#141a2a)}.mg.dk .mg-meta,.mg.dk .mg-empty{color:var(--ink-3,#8d8a9e)}.mg.dk .mg-empty b{color:var(--ink,#e7e5ef)}'
    + '.mg.dk .mg-dl{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:#93c5fd}.mg.dk .mg-dl.glb{background:' + ACC + ';color:#fff;border-color:transparent}'
    + '.mg.dk .mg-b{color:var(--ink-2,#b9b6c8)}.mg.dk .mg-b:hover{background:rgba(255,61,90,.2);color:#ff8fa3}.mg.dk .mg-toast{background:var(--panel-2,#252632)}'
    + '</style>';
  ctx.el.innerHTML = css + '<div class="mg"><div class="mg-head"><div><b>Your meshes</b><br><span data-o="count"></span></div><div class="mg-fin" data-o="fin"></div></div>'
    + '<div class="mg-grid" data-o="grid"></div>'
    + '<div class="mg-lb" data-o="lb"><div class="mg-lbt"><span class="t" data-o="lbt"></span><button class="mg-b" data-o="lbdel" title="Trash (Delete)">' + I.bin + '</button><button class="mg-b" data-o="lbx" title="Close (Esc)">' + I.x + '</button></div>'
    + '<div class="mg-lbm"><button class="mg-nav l" data-o="lbl" title="Newer">' + I.l + '</button><div style="position:relative;width:100%;height:100%"><img data-o="lbimg" alt="" style="position:absolute;inset:0;margin:auto"><div class="mg-3d" data-o="lb3d"></div><div class="mg-3dmsg" data-o="lb3dmsg"></div></div><button class="mg-nav r" data-o="lbr" title="Older">' + I.r + '</button></div>'
    + '<div class="mg-lbd"><div data-o="lbmeta"></div><div class="mg-dls" data-o="lbdls"></div></div></div>'
    + '<div class="mg-toast" data-o="toast"><span data-o="tmsg"></span><button data-o="undo">Undo</button></div></div>';
  function o(k) { return ctx.el.querySelector('[data-o="' + k + '"]'); }
  var root = ctx.el.querySelector('.mg'), grid = o('grid');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------------------------------------------------------------- kept with the view: deleted meshes, the numbering
  var st0 = ctx.state || {}, hidden = st0.hidden || {}, counter = +st0.counter || 0, names = st0.names || {};
  var fin = st0.fin || { key: 'satin' };
  function keep() {
    var keys = Object.keys(hidden); while (keys.length > 600) delete hidden[keys.shift()];
    var nk = Object.keys(names); while (nk.length > 600) delete names[nk.shift()];
    if (ctx.saveState) ctx.saveState({ hidden: hidden, counter: counter, names: names, fin: fin }, true);
  }

  // ---------------------------------------------------------------- the meshes
  var items = {}, order = [], cards = {}, csvRead = {}, rowsBy = {}, status = null;
  function runId() { return String((ctx.run && ctx.run.id) || 'files'); }
  function stemOf(name) { return String(name || '').split('/').pop().replace(/_preview\.png$/i, '').replace(/\.(glb|obj|stl|ply)$/i, ''); }
  var stale = { run: null, sig: null, files: {} };
  function sigOf(stream) { var s = stream && stream[0]; return s ? String(s.id) + '|' + s.channel + '|' + JSON.stringify(s.data || '').slice(0, 160) : ''; }
  function checkStale() {
    var run = runId(), stream = ((ctx.input('live') || {}).stream || []);
    if (stale.run === null) { stale.run = run; return; }
    if (run !== stale.run) {
      stale.run = run; stale.sig = sigOf(stream) || null; stale.files = {};
      ['glb', 'exports', 'previews', 'table'].forEach(function (k) { ((ctx.input(k) || {}).files || []).forEach(function (f) { stale.files[f.id || f.name] = 1; }); });
    }
    if (stale.sig && sigOf(stream) !== stale.sig) stale.sig = null;
  }
  function freshStream() { return stale.sig ? [] : ((ctx.input('live') || {}).stream || []); }
  function freshFiles(port) { return ((ctx.input(port) || {}).files || []).filter(function (f) { return !stale.files[f.id || f.name]; }); }
  function item(run, stem) {
    var k = run + '|' + stem;
    if (!items[k]) {
      if (!names[k]) { counter += 1; names[k] = counter; keep(); }
      items[k] = { key: k, run: run, stem: stem, n: names[k], files: {}, pic: null, row: null, fresh: true };
      order.push(items[k]);
    }
    return items[k];
  }
  function readAll() {
    var run = runId();
    status = null;
    freshStream().forEach(function (s) { if (s.channel === 'mesh_status' && s.data) status = s.data; });   // the last word of the generator
    ['glb', 'exports'].forEach(function (port) {
      freshFiles(port).forEach(function (f) {
        var m = /\.(glb|obj|stl|ply)$/i.exec(f.name); if (!m) return;
        item(run, stemOf(f.name)).files[m[1].toLowerCase()] = f;
      });
    });
    freshFiles('previews').forEach(function (f) {
      if (!/_preview\.png$/i.test(f.name)) return;
      var it = item(run, stemOf(f.name));
      if (it.pic || it.fetching) return;
      it.fetching = true;                                           // a copy in the browser, so it stays after this run
      ctx.files.buffer(f).then(function (buf) { it.pic = URL.createObjectURL(new Blob([buf], { type: 'image/png' })); it.fetching = false; layout(); },
        function () { it.fetching = false; layout(); });
    });
    freshFiles('table').forEach(function (f) {
      if (!/\.csv$/i.test(f.name)) return;
      var k = f.id || f.name; if (csvRead[k]) return; csvRead[k] = 1;
      ctx.files.text(f).then(function (t) { ctx.parseCsv(t).forEach(function (r) { if (r.object) rowsBy[run + '|' + r.object] = r; }); layout(); }, function () {});
    });
    order.forEach(function (it) { if (rowsBy[it.key]) it.row = rowsBy[it.key]; });
  }

  // ---------------------------------------------------------------- cards
  function shown() { return order.filter(function (it) { return !hidden[it.key] && (it.pic || it.files.glb); }).sort(function (a, b) { return b.n - a.n; }); }
  function num(x) { x = +x; return isFinite(x) ? x.toLocaleString() : ''; }
  function meta(it) {
    var r = it.row || {};
    return [r.model, r.vertices ? num(r.vertices) + ' vertices' : '', r.faces ? num(r.faces) + ' faces' : '', r.colour ? (r.colour === 'none' ? 'no colour' : 'colour') : '', +r.seconds ? r.seconds + ' s' : ''].filter(Boolean).join(' ' + DOT + ' ');
  }
  function dlButtons(it, host) {
    host.innerHTML = '';
    EXTS.forEach(function (e) {
      var f = it.files[e]; if (!f) return;
      if (it.row && it.row.files && String(it.row.files).split(';').indexOf(it.stem + '.' + e) < 0) return;   // made for the 3D view only
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mg-dl' + (e === 'glb' ? ' glb' : ''); b.innerHTML = I.dl + e.toUpperCase(); b.title = 'Download ' + f.name;
      b.onclick = function (ev) { ev.stopPropagation(); save(f, e, b); };
      host.appendChild(b);
    });
  }
  function save(f, e, btn) {
    btn.disabled = true;
    ctx.files.buffer(f).then(function (buf) { return ctx.save(f.name.split('/').pop(), new Blob([buf], { type: MIME[e] })); })
      .then(function () { btn.disabled = false; }, function (err) { btn.disabled = false; toast('Download failed: ' + ((err && err.message) || 'the file is no longer on the worker'), false); });
  }
  function card(it) {
    var c = cards[it.key];
    if (!c) {
      c = document.createElement('div'); c.className = 'mg-card';
      c.innerHTML = '<img class="mg-pic" alt=""><span class="mg-num"></span><div class="mg-body"><div class="mg-title"><b></b><button class="mg-b" data-a="del" title="Trash">' + I.bin + '</button></div>'
        + '<div class="mg-meta"></div><div class="mg-dls"></div></div>';
      c.querySelector('.mg-pic').onclick = function () { view3d(it); };
      c.querySelector('.mg-pic').title = 'Show it in the 3D view';
      c.querySelector('[data-a="del"]').onclick = function (e) { e.stopPropagation(); trash(it); };
      cards[it.key] = c;
    }
    var im = c.querySelector('.mg-pic');
    if (it.pic && im.getAttribute('src') !== it.pic) im.src = it.pic;
    c.querySelector('.mg-num').textContent = '#' + it.n;
    c.querySelector('.mg-title b').textContent = it.stem;
    c.querySelector('.mg-meta').textContent = meta(it) || (it.run !== 'files' ? 'Run #' + it.run : '');
    var have = EXTS.filter(function (e) { return it.files[e]; }).join(',') + '|' + ((it.row && it.row.files) || '');
    if (c.__dls !== have) { c.__dls = have; dlButtons(it, c.querySelector('.mg-dls')); }
    c.classList.toggle('sel', sel3d === it.key);
    var nw = c.querySelector('.mg-new');
    if (it.fresh && it.run === runId() && !nw) { nw = document.createElement('span'); nw.className = 'mg-new'; nw.textContent = 'NEW'; c.appendChild(nw); }
    else if (!(it.fresh && it.run === runId()) && nw) nw.remove();
    return c;
  }
  var ph = null;
  function placeholder() {
    if (!(ctx.run && ctx.run.active)) return null;
    if (!ph) { ph = document.createElement('div'); ph.className = 'mg-card mg-ph'; ph.innerHTML = '<div class="mg-pic">' + I.cube + '<b></b><small></small><div class="mg-pp"><div></div></div></div><div class="mg-body"><div class="mg-meta"></div></div>'; }
    var s = status || {}, pct = isFinite(+s.percent) ? +s.percent : 0;
    var names = { awaiting_upload: 'Sending the pictures', upload_complete: 'Pictures received', installing: 'Installing (first time only)', loading: 'Loading the model', generating: 'Building the meshes', exported: 'Exporting', preparing: 'Preparing' };
    ph.querySelector('b').textContent = (names[s.stage] || 'Starting') + ELL;
    ph.querySelector('small').textContent = s.message || 'the meshes appear here as soon as they are made';
    ph.querySelector('.mg-pp>div').style.width = Math.round(pct) + '%';
    ph.querySelector('.mg-meta').textContent = 'Run #' + ctx.run.id;
    return ph;
  }
  var lastSig = '';
  function layout() {
    if (!alive) return;
    var list = shown(), want = [], p = placeholder();
    if (p) want.push(p);
    list.forEach(function (it) { want.push(card(it)); });
    if (!want.length) {
      if (lastSig !== 'empty') { lastSig = 'empty'; grid.innerHTML = '<div class="mg-empty">' + I.cube + '<b>No meshes yet</b>Choose pictures in 1 ' + DOT + ' Mesh Studio and press Generate meshes: they appear here, kept across runs.</div>'; }
    } else {
      var sig = want.map(function (c) { return c === ph ? 'ph' : c.__k || (c.__k = Math.random().toString(36).slice(2)); }).join(',');
      if (sig !== lastSig) { lastSig = sig; grid.replaceChildren.apply(grid, want); }
    }
    o('count').textContent = list.length ? list.length + ' mesh' + (list.length === 1 ? '' : 'es') + ' ' + DOT + ' kept across runs' : 'kept across runs';
    if (lb.it) drawLb();
  }

  // ---------------------------------------------------------------- trash and undo
  var undoList = [], toastT = 0;
  function toast(t, undo) {
    o('tmsg').textContent = t; o('undo').style.display = undo ? '' : 'none';
    o('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { o('toast').classList.remove('on'); undoList = []; }, 6000);
  }
  function trash(it) {
    var list = shown(), i = list.indexOf(it);
    hidden[it.key] = 1; keep(); undoList.push(it.key);
    toast('Mesh #' + it.n + ' deleted', true);
    if (lb.it === it) { var nx = list[i + 1] || list[i - 1]; if (nx && nx !== it) lb.it = nx; else closeLb(); }
    layout();
  }
  o('undo').onclick = function () {
    var k = undoList.pop(); if (k) { delete hidden[k]; keep(); layout(); }
    if (!undoList.length) o('toast').classList.remove('on');
  };

  // ---------------------------------------------------------------- the large view
  // ---------------------------------------------------------------- the finish (colour) of the meshes in 3D
  function tint() {
    if (fin.key === 'own') return { reset: true };
    if (fin.key === 'custom') return { color: fin.color || '#6f747c', metalness: 0.6, roughness: 0.4 };
    var f = FIN.filter(function (x) { return x[0] === fin.key; })[0] || FIN[0];
    return { color: f[2], metalness: f[3], roughness: f[4] };
  }
  function sendTint() { try { if (typeof ctx.peer === 'function') ctx.peer('model-color', tint()); } catch (e) {} }
  function tintScene(obj) {                                         // the large view: the same finish
    var t = tint();
    obj.traverse(function (m) {
      if (!m.isMesh || !m.material) return;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach(function (x) {
        if (!x || x.map || x.vertexColors || !x.color) return;
        var u = x.userData || (x.userData = {});
        if (!u.own) u.own = { color: x.color.getHex(), metalness: x.metalness, roughness: x.roughness };
        var v = t.reset ? u.own : t;
        x.color.set(v.color); if ('metalness' in x) x.metalness = v.metalness; if ('roughness' in x) x.roughness = v.roughness;
      });
    });
  }
  function drawFin() {
    var host = o('fin'); host.innerHTML = '<small>Colour in 3D</small>';
    FIN.forEach(function (f) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mg-sw' + (f[0] === 'own' ? ' own' : '') + (fin.key === f[0] ? ' on' : '');
      if (f[2]) b.style.background = 'radial-gradient(circle at 35% 30%,#fff8,transparent 45%),' + f[2];
      b.title = f[1];
      b.onclick = function () { fin = { key: f[0] }; keep(); drawFin(); applyFin(); };
      host.appendChild(b);
    });
    var c = document.createElement('label'); c.className = 'mg-cust' + (fin.key === 'custom' ? ' on' : ''); c.title = 'Any colour';
    if (fin.key === 'custom') c.style.background = fin.color;
    else c.style.background = 'conic-gradient(from 90deg,#fff,#888,#fff)';
    var inp = document.createElement('input'); inp.type = 'color'; inp.value = fin.color || '#6f747c';
    inp.oninput = function () { fin = { key: 'custom', color: inp.value }; c.style.background = inp.value; applyFin(); };
    inp.onchange = function () { keep(); drawFin(); };
    c.appendChild(inp); host.appendChild(c);
  }
  function applyFin() { sendTint(); if (V3 && V3.obj) tintScene(V3.obj); }
  try { ctx.on('peer', function (topic) { if (topic === 'model-ready') sendTint(); }); } catch (e) {}

  var lb = { it: null }, sel3d = null;
  // A click on a mesh: the 3D view next to this one shows it when it holds it (the meshes of the latest run); a mesh of
  // an earlier run, which the 3D view no longer holds, opens here in a 3D view of its own (turn it with the mouse).
  function view3d(it) {
    var f = it.files.glb;
    if (f && it.run === runId() && typeof ctx.peer === 'function') {
      try { ctx.peer('model-pick', { name: f.name }); } catch (e) {}
      setTimeout(sendTint, 300);
      sel3d = it.key; layout();
      toast('Mesh #' + it.n + ' is in the 3D view', false);
      return;
    }
    open(it);
  }
  function open(it) { lb.it = it; o('lb').classList.add('on'); drawLb(); }
  function closeLb() { lb.it = null; lb.shown = null; o('lb').classList.remove('on'); stop3d(); }
  var V3 = null;
  function stop3d() {
    if (!V3) return;
    V3.alive = false; cancelAnimationFrame(V3.raf);
    try { V3.ro.disconnect(); } catch (e) {}
    try { V3.controls.dispose(); V3.renderer.dispose(); V3.renderer.forceContextLoss(); } catch (e) {}
    o('lb3d').innerHTML = ''; V3 = null;
  }
  function show3d(it) {
    stop3d();
    var im = o('lbimg'), msg = o('lb3dmsg'), THREE = ctx.THREE, A = THREE && THREE.addons, f = it.files.glb;
    im.style.visibility = 'visible'; msg.textContent = '';
    if (!THREE || !A || !A.GLTFLoader || !A.OrbitControls || !f) { msg.textContent = 'No 3D model for this one: its picture.'; return; }
    msg.textContent = 'Loading the model' + ELL;
    var host = o('lb3d'), renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { msg.textContent = 'No 3D in this browser right now: its picture.'; return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);
    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
    try { var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new A.RoomEnvironment(), 0.04).texture; } catch (e) {}
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 0.35));
    var key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(3, 5, 4); scene.add(key);
    var controls = new A.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 1.2;
    renderer.domElement.addEventListener('pointerdown', function () { controls.autoRotate = false; });
    var v = V3 = { alive: true, renderer: renderer, controls: controls, raf: 0 };
    function size() { var w = host.clientWidth || 400, h = host.clientHeight || 300; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    try { v.ro = new ResizeObserver(size); v.ro.observe(host); } catch (e) {}
    size();
    (function loop() { if (!v.alive) return; v.raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); })();
    ctx.files.buffer(f).then(function (buf) {
      if (!v.alive) return;
      new A.GLTFLoader().parse(buf, '', function (g) {
        if (!v.alive) return;
        var obj = g.scene, box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), r = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 1e-3);
        obj.position.sub(c); scene.add(obj); v.obj = obj; tintScene(obj);
        camera.position.set(r * 1.6, r * 0.9, r * 2.2); camera.near = r / 100; camera.far = r * 100; camera.updateProjectionMatrix();
        controls.target.set(0, 0, 0); controls.update();
        im.style.visibility = 'hidden'; msg.textContent = 'Drag to turn ' + DOT + ' scroll to zoom';
        setTimeout(function () { if (v.alive && msg.textContent.indexOf('Drag') === 0) msg.textContent = ''; }, 4000);
      }, function () { if (v.alive) msg.textContent = 'This model could not be read: its picture.'; });
    }, function () { if (v.alive) msg.textContent = 'The model is no longer on the worker: its picture.'; });
  }
  function drawLb() {
    var it = lb.it, list = shown(), i = list.indexOf(it);
    if (i < 0) { closeLb(); return; }
    var im = o('lbimg'); if (it.pic && im.getAttribute('src') !== it.pic) im.src = it.pic;
    if (lb.shown !== it.key) { lb.shown = it.key; show3d(it); }
    o('lbt').textContent = '#' + it.n + ' ' + DOT + ' ' + it.stem + ' ' + DOT + ' ' + (i + 1) + ' of ' + list.length;
    var r = it.row || {};
    o('lbmeta').textContent = [meta(it), r.views ? 'from ' + r.views.replace(/,/g, ', ') : '', r.pictures ? r.pictures.replace(/;/g, ', ') : '', r.watertight === 'True' || r.watertight === 'true' ? 'watertight' : '', it.run !== 'files' ? 'run #' + it.run : ''].filter(Boolean).join(' ' + DOT + ' ');
    dlButtons(it, o('lbdls'));
    o('lbl').disabled = i <= 0; o('lbr').disabled = i >= list.length - 1;
  }
  function step(d) { var list = shown(), i = list.indexOf(lb.it); if (list[i + d]) { lb.it = list[i + d]; drawLb(); } }
  o('lbl').onclick = function () { step(-1); }; o('lbr').onclick = function () { step(1); };
  o('lbx').onclick = closeLb; o('lbdel').onclick = function () { if (lb.it) trash(lb.it); };
  function onKey(e) {
    if (!lb.it || !root.isConnected) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Delete' || e.key === 'Backspace') trash(lb.it); else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  // ---------------------------------------------------------------- updates
  var lastRun = null;
  function update() {
    if (!alive) return;
    checkStale();
    var run = runId();
    if (run !== lastRun) { lastRun = run; order.forEach(function (it) { if (it.run !== run) it.fresh = false; }); }
    readAll(); layout();
  }
  function theme() { root.classList.toggle('dk', ctx.theme === 'dark'); }
  ctx.on('update', function () { theme(); update(); });
  ctx.on('run', update);
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));
  timers.push(setInterval(function () { if (ctx.run && ctx.run.active) update(); }, 2000));
  window.__meshGallery = { dispose: function () {
    alive = false; timers.forEach(clearInterval); document.removeEventListener('keydown', onKey); stop3d();
    order.forEach(function (it) { if (it.pic) try { URL.revokeObjectURL(it.pic); } catch (e) {} });
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };
  theme(); drawFin(); update(); setTimeout(sendTint, 1500);
}
